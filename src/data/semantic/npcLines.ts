/**
 * 案件データから NPC（クライアント側の登場人物）の台詞を、話者と場面つきで列挙する。
 * 検査専用。プレイヤー（FDE）の発話・コーチング・ナレーションは含めない。
 */
import type { CaseScenario, TargetCardReaction } from '@/types';

export type NpcScene =
  /** 聞き込み（開始時から見える発言） */
  | 'hearing_initial'
  /** 聞き込み（反応・後から出る発言） */
  | 'hearing'
  | 'interrupt'
  | 'objection'
  /** 仲間集め（部長） */
  | 'nemawashi'
  /** 決裁バトル（決裁者＋部長） */
  | 'executive';

export interface NpcLine {
  /** 話者のキャラクターID。特定できない場合は undefined */
  speakerId?: string;
  scene: NpcScene;
  /** データ上の位置（例: statements[s1].targets[t1].reactions[card_x].dialogue） */
  location: string;
  text: string;
}

function pushReaction(
  out: NpcLine[],
  r: TargetCardReaction,
  fallbackSpeaker: string | undefined,
  location: string
): void {
  out.push({ speakerId: r.speakerId ?? fallbackSpeaker, scene: 'hearing', location, text: r.dialogue });
}

export function collectNpcLines(scenario: CaseScenario): NpcLine[] {
  const out: NpcLine[] = [];

  for (const st of scenario.statements) {
    out.push({
      speakerId: st.speakerId,
      scene: st.initiallyVisible ? 'hearing_initial' : 'hearing',
      location: `statements[${st.id}].text`,
      text: st.text,
    });
    for (const t of st.targets) {
      const base = `statements[${st.id}].targets[${t.id}]`;
      const groups: Array<[string, Record<string, TargetCardReaction> | undefined]> = [
        ['reactions', t.reactions],
        ['chainReactions', t.chainReactions],
        ['unsafeReactions', t.unsafeReactions],
      ];
      for (const [group, map] of groups) {
        for (const [cardId, r] of Object.entries(map ?? {})) {
          pushReaction(out, r, st.speakerId, `${base}.${group}[${cardId}].dialogue`);
        }
      }
      for (const [cardId, choices] of Object.entries(t.questionChoices ?? {})) {
        const speaker = t.reactions[cardId]?.speakerId ?? st.speakerId;
        for (const c of choices) {
          if (c.dialogueOverride) {
            out.push({
              speakerId: speaker,
              scene: 'hearing',
              location: `${base}.questionChoices[${cardId}][${c.id}].dialogueOverride`,
              text: c.dialogueOverride,
            });
          }
          for (const rc of c.recoveryChoices ?? []) {
            out.push({
              speakerId: speaker,
              scene: 'hearing',
              location: `${base}.questionChoices[${cardId}][${c.id}].recoveryChoices[${rc.id}].dialogue`,
              text: rc.dialogue,
            });
          }
        }
      }
    }
  }

  for (const g of scenario.globalCardActions ?? []) {
    out.push({
      speakerId: g.reaction.speakerId,
      scene: 'hearing',
      location: `globalCardActions[${g.cardId}].reaction.dialogue`,
      text: g.reaction.dialogue,
    });
  }

  const ie = scenario.interruptEvent;
  if (ie) {
    out.push({ speakerId: ie.speakerId, scene: 'interrupt', location: `interruptEvent[${ie.id}].promptDialogue`, text: ie.promptDialogue });
    for (const c of ie.choices) {
      out.push({
        speakerId: ie.speakerId,
        scene: 'interrupt',
        location: `interruptEvent[${ie.id}].choices[${c.id}].replyDialogue`,
        text: c.replyDialogue,
      });
    }
  }

  for (const o of scenario.objections) {
    const fields: Array<[string, string | undefined]> = [
      ['argument', o.argument],
      ['successDialogue', o.successDialogue],
      ['partialSuccessDialogue', o.partialSuccessDialogue],
      ['failDialogue', o.failDialogue],
    ];
    for (const [f, text] of fields) {
      if (text) out.push({ speakerId: o.speakerId, scene: 'objection', location: `objections[${o.id}].${f}`, text });
    }
  }

  const nm = scenario.nemawashi;
  if (nm) {
    const charOfStakeholder = (id: string): string | undefined =>
      nm.stakeholders.find((s) => s.id === id)?.characterId;
    for (const s of nm.stakeholders) {
      const base = `nemawashi.stakeholders[${s.id}]`;
      const push = (loc: string, text: string) =>
        out.push({ speakerId: s.characterId, scene: 'nemawashi', location: `${base}.${loc}`, text });
      for (const a of s.approaches) {
        push(`approaches[${a.id}].alliedDialogue`, a.alliedDialogue);
        push(`approaches[${a.id}].conditionalDialogue`, a.conditionalDialogue);
        push(`approaches[${a.id}].holdDialogue`, a.holdDialogue);
      }
      push('recovery.recoveryDialogue', s.recovery.recoveryDialogue);
      push('meeting.statement', s.meeting.statement);
      push('meeting.hitReaction', s.meeting.hitReaction);
      for (const h of s.meeting.hooks) {
        push(`meeting.hooks[${h.id}].missReaction`, h.missReaction);
        if (h.followUp) push(`meeting.hooks[${h.id}].followUp`, h.followUp);
        for (const [cid, ack] of Object.entries(h.acknowledgementByCardId ?? {})) {
          push(`meeting.hooks[${h.id}].acknowledgementByCardId[${cid}]`, ack);
        }
      }
      for (const c of s.meeting.choices) push(`meeting.choices[${c.id}].reply`, c.reply);
      // ADR-0018: 聞き込みで納得済みの相手が出す、引き継ぎ後の懸念
      const next = s.continuity?.nextConcern;
      if (next) {
        push('continuity.nextConcern.statement', next.statement);
        if (next.hitReaction) push('continuity.nextConcern.hitReaction', next.hitReaction);
        for (const h of next.hooks ?? []) {
          if (h.missReaction) push(`continuity.nextConcern.hooks[${h.id}].missReaction`, h.missReaction);
        }
      }
    }
    for (const q of nm.executiveQuestions) {
      const base = `nemawashi.executiveQuestions[${q.id}]`;
      const exec = nm.executiveCharacterId;
      const blocker = charOfStakeholder(q.meeting.blockerStakeholderId);
      const push = (speakerId: string | undefined, loc: string, text: string | undefined) => {
        if (text) out.push({ speakerId, scene: 'executive', location: `${base}.${loc}`, text });
      };
      push(exec, 'meeting.statement', q.meeting.statement);
      push(exec, 'meeting.hitReaction', q.meeting.hitReaction);
      for (const h of q.meeting.hooks) push(exec, `meeting.hooks[${h.id}].missReaction`, h.missReaction);
      push(blocker, 'meeting.interjection', q.meeting.interjection);
      push(exec, 'meeting.secondStrike.challenge', q.meeting.secondStrike.challenge);
      push(blocker, 'meeting.secondStrike.assistLine', q.meeting.secondStrike.assistLine);
      for (const p of q.policies) {
        push(exec, `policies[${p.id}].passDialogue`, p.passDialogue);
        push(exec, `policies[${p.id}].partialDialogue`, p.partialDialogue);
        push(exec, `policies[${p.id}].failDialogue`, p.failDialogue);
        push(p.comboAllyCharacterId, `policies[${p.id}].comboDialogue`, p.comboDialogue);
      }
    }
  }

  return out;
}
