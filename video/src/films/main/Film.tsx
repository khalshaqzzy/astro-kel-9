import React from 'react';
import { AbsoluteFill } from 'remotion';
import { NightPart, NIGHT_T } from './night';
import { DayPart } from './day';
import { BoothPart } from './booth';
import { Finale, Wipe } from './finale';
import { Captions } from './captions';
import { END, F } from './time';

export const T = { cut: F(NIGHT_T.tCut), paper: F(NIGHT_T.tPaper), end: F(END) } as const;
export const JOINS: ({ at: number; len: number } | number)[] = [657, { at: 2287, len: 90 }, 2716, 3650, 5837, 6456, 6799, { at: 7077, len: 90 }, 7616, { at: 9474, len: 90 }, { at: 10686, len: 30 }, 10806, 11130, 11336, 11597, { at: 11876, len: 30 }, { at: 11969, len: 30 }, { at: 12075, len: 30 }, 12369, 12590, 12728, 12937, 13419, 13541, 13798, 14191, { at: 14365, len: 30 }, { at: 14546, len: 30 }, 15302, { at: 16001, len: 60 }];
export const Film: React.FC = () => (
  <AbsoluteFill style={{ background: '#040b10' }}>
    <NightPart />
    <DayPart />
    <BoothPart />
    <Finale />
    <Wipe />
    <Captions />
  </AbsoluteFill>
);
export const duration = F(END);
