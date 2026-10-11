"use client";

import React from 'react';
import { useSettings } from "@/contexts/settings-context";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";
import { Plus, Minus, Crown, Trophy, Play } from "lucide-react";

const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

export function ScoreboardDisplay() {
  const { scoreboardSettings, updateScoreboardTeamScore, startScoreboard } = useSettings();
  const { teams, status, timeLeft, winCondition, winnerTeamId } = scoreboardSettings;

  const winner = teams.find(t => t.id === winnerTeamId);

  if (status === 'idle') {
    return (
      <Card className="p-8 md:p-12 flex flex-col items-center gap-6 shadow-2xl animate-in fade-in zoom-in-75 w-full max-w-md">
        <Trophy className="w-16 h-16 text-accent" />
        <h2 className="text-4xl font-bold text-center">Tabellone Punteggi</h2>
        <p className="text-muted-foreground text-center">
            Configura le squadre e le regole, poi premi "Inizia" per cominciare la gara.
        </p>
        <Button size="lg" className="mt-4" onClick={startScoreboard}>
            <Play className="mr-2"/>
            Inizia Gara
        </Button>
      </Card>
    );
  }

  if (status === 'finished' && winner) {
    return (
        <Card className="p-8 md:p-12 flex flex-col items-center gap-6 shadow-2xl animate-in fade-in zoom-in-75">
            <Crown className="w-16 h-16 text-yellow-500" />
            <h2 className="text-4xl font-bold text-center">Vince la squadra</h2>
            <div className="flex items-center gap-4 p-4 rounded-lg" style={{ backgroundColor: `${winner.color}20` }}>
                <div className="w-8 h-8 rounded-full" style={{ backgroundColor: winner.color }} />
                <span className="text-3xl coach:text-6xl font-bold" style={{ color: winner.color }}>{winner.name}</span>
            </div>
        </Card>
    );
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-start gap-8 p-4">
       {winCondition === 'timeLimit' && (
         <div className="text-center p-4 bg-card rounded-xl shadow-md">
            <p className="text-muted-foreground coach:text-2xl">Tempo Rimanente</p>
            <p className="text-6xl coach:text-8xl font-bold font-mono tnum">{formatTime(timeLeft)}</p>
         </div>
       )}

      <div className="w-full flex flex-wrap justify-center items-stretch gap-8">
        {teams.map(team => (
          <Card key={team.id} className="flex flex-col items-center justify-center p-6 text-center flex-1 min-w-[300px] max-w-md" style={{ borderTop: `4px solid ${team.color}`, boxShadow: `0 10px 30px -12px ${team.color}70` }}>
            <CardHeader className="p-0 mb-4">
              <CardTitle className="text-4xl coach:text-6xl font-bold" style={{ color: team.color }}>{team.name}</CardTitle>
            </CardHeader>
            <CardContent className="p-0 flex flex-col items-center gap-4">
               <p className="text-9xl coach:text-[10rem] font-bold font-mono tnum">{team.score}</p>
               <div className="flex gap-2">
                 <Button size="lg" className="coach:h-16 coach:w-16" variant="outline" onClick={() => updateScoreboardTeamScore(team.id, -1)} disabled={status === 'finished'}>
                    <Minus className="w-8 h-8"/>
                  </Button>
                  <Button size="lg" className="coach:h-16 coach:w-16" variant="outline" onClick={() => updateScoreboardTeamScore(team.id, 1)} disabled={status === 'finished'}>
                    <Plus className="w-8 h-8"/>
                  </Button>
                </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
