'use client';

import { useState } from 'react';
import { ScrollGuide } from './ScrollGuide';
import type { RoadmapRecommendation } from '@/data/reports/digital-identity';

interface GoalMeta {
  readonly num: 1 | 2 | 3 | 4;
  readonly short: string;
  readonly title: string;
  readonly count: number;
}

const priorities = ['High', 'Medium', 'Low', 'Not specified'] as const;
const times = ['Immediate', 'Medium-Term', 'Long-Term', 'Not specified'] as const;

export function IdRoadmapExplorer({ goals, recommendations }: {
  goals: readonly GoalMeta[];
  recommendations: readonly RoadmapRecommendation[];
}) {
  const [priority, setPriority] = useState('');
  const [time, setTime] = useState('');
  const [goal, setGoal] = useState('');
  const [choice, choose] = useState(1);
  const visible = recommendations.filter(item =>
    (!goal || String(item.goalNum) === goal) &&
    (!priority || item.priority === priority) &&
    (!time || item.timeframe === time)
  );
  const active = visible.find(item => item.num === choice) ?? visible[0];
  const position = visible.indexOf(active);

  return (
    <figure className="actions">
      <figcaption>One square per recommendation · Colour shows the authors’ priority</figcaption>
      <ScrollGuide count={goal || priority || time ? 1 : goals.length}
          onStep={i => choose(recommendations.find(item => item.goalNum === goals[i].num)!.num)}>
        <div className="action-key">
          {priorities.map(label => (
            <span key={label}><i data-priority={label} />
              {recommendations.filter(item => item.priority === label).length} {label.toLowerCase()}
            </span>
          ))}
        </div>
        <div className="action-controls">
          <select aria-label="Goal" value={goal} onChange={e => setGoal(e.target.value)}>
            <option value="">All goals</option>
            {goals.map(g => <option key={g.num} value={g.num}>{g.short}</option>)}
          </select>
          <select aria-label="Priority" value={priority} onChange={e => setPriority(e.target.value)}>
            <option value="">All priorities</option>
            {priorities.map(label => <option key={label}>{label}</option>)}
          </select>
          <select aria-label="Timeframe" value={time} onChange={e => setTime(e.target.value)}>
            <option value="">All timeframes</option>
            {times.map(label => <option key={label}>{label}</option>)}
          </select>
          <button onClick={() => { setGoal(''); setPriority(''); setTime(''); choose(1); }}>Reset</button>
        </div>
        {goals.map(g => {
          const members = recommendations.filter(item => item.goalNum === g.num);
          return (
            <div className="action-row" key={g.num}>
              <span>{g.short} · {members.length}</span>
              <div>
                {members.map(item => (
                  <button key={item.num} disabled={!visible.includes(item)} aria-pressed={active === item}
                    data-priority={item.priority} onClick={() => choose(item.num)}
                    aria-label={'Recommendation ' + item.num + ', ' + item.priority + ', ' + item.improvementArea}>
                    {item.num}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
        <div className="action-detail">
          {active ? (
            <>
              <span className="annotation">Recommendation {active.num} · {active.priority === 'Not specified' ? 'Priority and timeframe unspecified' : active.priority + ' priority · ' + active.timeframe}</span>
              <p>{active.text}</p>
              <div>
                <button disabled={!position} onClick={() => choose(visible[position - 1].num)}>← Previous</button>
                <span>{position + 1} of {visible.length}</span>
                <button disabled={position === visible.length - 1} onClick={() => choose(visible[position + 1].num)}>Next →</button>
              </div>
            </>
          ) : <p>No action matches all three filters. Reset to see every recommendation.</p>}
        </div>
      </ScrollGuide>
      <details>
        <summary>Read all matching recommendations ({visible.length})</summary>
        <ol>{visible.map(item => <li key={item.num} value={item.num}>{item.text} <span className="annotation">{item.priority} · {item.timeframe}</span></li>)}</ol>
      </details>
      <p className="annotation">The authors group actions 4 and 5 together in their priority table. They give no priority or timeframe for action 17.</p>
    </figure>
  );
}
