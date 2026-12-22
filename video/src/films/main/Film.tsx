import React from 'react';
import { AbsoluteFill } from 'remotion';
import { NightPart, NIGHT_T } from './night';
import { DayPart } from './day';
import { BoothPart } from './booth';
import { Finale, Wipe } from './finale';
import { END, F } from './time';

export const T = { cut: F(NIGHT_T.tCut), paper: F(NIGHT_T.tPaper), end: F(END) } as const;
export const JOINS: ({ at: number; len: number } | number)[] = [657, { at: 2220, len: 90 }, 3629, 5272, 5755, 6213, 8077, { at: 8259, len: 106 }, { at: 8678, len: 90 }, 9297, 9475, 9590, 9914, { at: 10105, len: 30 }, { at: 10246, len: 30 }, { at: 10327, len: 30 }, 10557, 10778, 11125, 11607, 11729, 11986, 12367, 12785, 13117, 13320, 13816, { at: 13953, len: 44 }];
export const Film: React.FC = () => (
  <AbsoluteFill style={{ background: '#040b10' }}>
    <NightPart />
    <DayPart />
    <BoothPart />
    <Finale />
    <Wipe />
  </AbsoluteFill>
);
export const duration = F(END);
