# Clinical Content Sources

Every spoken question, outcome, and family follow-up prompt in Touchline is fixed text checked into `src/clinical/questions.js`. No LLM generates medical questions, advice, or clearance text.

Touchline **does not reproduce SCAT6 or CRT6** (which require licensed clinical/sideline administration and copyrighted instruments). Touchline is **not a medical device**, does not diagnose concussion, and never clears a child to play.

## Sources Used (Public Coach Guidance Only)

1. **CDC HEADS UP to Youth Sports** — public coach guidance on concussion danger signs, signs observed by coaches, and athlete-reported symptoms.
2. **FIFA & WHO "Suspect and Protect" (2024)** — global football concussion awareness campaign principles:
   - Recognise suspected concussion immediately ("if in doubt, sit them out").
   - No same-day return to play or training.
   - Symptoms can appear or worsen up to 72 hours later.
   - Only a qualified medical doctor can clear a player to return.
3. **Maddocks, D. L., Dicker, G. D., & Saling, M. M. (1995)** — *The assessment of orientation following concussion in athletes*, Clinical Journal of Sport Medicine, 5(1), 32–35. (Publicly published five orientation questions adapted to coach-supplied ground truth for today's match.)

## Question-by-Question Mapping

| Question ID | Speaker | Fixed Content Summary | Primary Public Source |
|---|---|---|---|
| `danger_signs` | Coach | Seizure, worsening headache, repeated vomiting, weakness/numbness, unusual behaviour, loss of consciousness, can't be woken | CDC HEADS UP (Danger Signs) |
| `player_name` | Coach | Roster identification for follow-up record (no clinical scoring) | Operational workflow |
| `obs_lay_still` | Coach | Lay still / motionless on the ground after the knock | CDC HEADS UP (Signs Observed) |
| `obs_unsteady` | Coach | Unsteady on feet / off balance getting up | CDC HEADS UP (Signs Observed) |
| `obs_dazed` | Coach | Dazed, stunned, or blank look | CDC HEADS UP (Signs Observed) |
| `obs_held_head` | Coach | Held or clutched their head | CDC HEADS UP (Signs Observed) |
| `coach_venue` | Coach | Reference ground/venue for today's match | Maddocks et al. (1995) reference fact |
| `coach_half` | Coach | Reference match half (`1st` / `2nd`) | Maddocks et al. (1995) reference fact |
| `coach_last_scorer` | Coach | Reference last goal scorer (or no goals) | Maddocks et al. (1995) reference fact |
| `orient_venue` | Player | What ground are we playing at today? | Maddocks et al. (1995) Q1 |
| `orient_half` | Player | Which half of the match is it right now? | Maddocks et al. (1995) Q2 |
| `orient_last_scorer` | Player | Who scored the last goal in this match? | Maddocks et al. (1995) Q3 |
| `orient_last_opponent` | Player | Which team did you play against last week? | Maddocks et al. (1995) Q4 |
| `orient_last_win` | Player | Did your team win last week's game? | Maddocks et al. (1995) Q5 |
| `sym_headache` | Player | Headache or pressure in head | CDC HEADS UP (Symptoms) |
| `sym_dizziness` | Player | Dizziness or spinning sensation | CDC HEADS UP (Symptoms) |
| `sym_nausea` | Player | Feeling sick / nauseous | CDC HEADS UP (Symptoms) |
| `sym_vision` | Player | Blurry or double vision | CDC HEADS UP (Symptoms) |
| `sym_foggy` | Player | Feeling sluggish, hazy, or foggy | CDC HEADS UP (Symptoms) |
| `sym_not_right` | Player | "Not feeling right" | CDC HEADS UP (Symptoms) |
| `family_danger` | Parent | 72-hour danger sign check (triggers hospital instruction + coach SMS + cancels remaining calls) | CDC HEADS UP + FIFA/WHO (2024) |
| `family_symptoms` | Parent | 72-hour symptom check | CDC HEADS UP + FIFA/WHO (2024) |

## Fixed Outcomes (Strictly Three Values)

1. `EMERGENCY`: Call 108 / emergency hospital immediately.
2. `REMOVE`: Take off the pitch, no same-day return, see a doctor.
3. `NO_SIGNS_YET`: No signs yet — keep off if in doubt; never "they're fine".

## Notice on Evaluation Labels

The 12 evaluation scenarios in `src/eval/scenarios.js` were written and labelled by the Touchline builders for engineering safety testing. They have **not yet** been reviewed by a physiotherapist or sports medicine doctor.
