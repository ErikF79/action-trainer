
"use client";

import React, { useState } from 'react';
import { useSettings, type Team, type TournamentMatch, type TeamStanding } from "@/contexts/settings-context";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";
import { Award, Medal, Trophy, Pencil, Save, Crown } from "lucide-react";
import { Input } from '../ui/input';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '../ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';


const MatchCard = ({ match, teams, onSave, isElimination }: { match: TournamentMatch, teams: Team[], onSave: (matchId: string, score1: number, score2: number) => void, isElimination?: boolean }) => {
    const { toast } = useToast();
    const team1 = teams.find(t => t.id === match.team1Id);
    // team2 can be null in case of a bye
    const team2 = teams.find(t => t.id === match.team2Id);

    const [score1, setScore1] = useState(match.team1Score ?? '');
    const [score2, setScore2] = useState(match.team2Score ?? '');
    const [isEditing, setIsEditing] = useState(match.status === 'pending');

    if (!team1) return null;

    const handleSave = () => {
        if (!team2) return; // Cannot save a bye match
        const s1 = parseInt(score1 as string, 10);
        const s2 = parseInt(score2 as string, 10);
        if (isNaN(s1) || isNaN(s2) || s1 < 0 || s2 < 0) {
            toast({ title: "Punteggio non valido", description: "Inserisci numeri validi e non negativi.", variant: "destructive" });
            return;
        }
        if (isElimination && s1 === s2) {
            toast({ title: "Pareggio non ammesso", description: "Nella modalità a eliminazione diretta non sono ammessi pareggi.", variant: "destructive"});
            return;
        }
        onSave(match.id, s1, s2);
        setIsEditing(false);
    }
    
    const getWinnerClass = (teamId: number) => {
        if (match.status !== 'finished') return '';
        if (match.winnerId === 'draw') return 'border-muted-foreground';
        return match.winnerId === teamId ? 'border-primary font-bold' : 'border-destructive opacity-70';
    }
    
    // Bye Match
    if (!team2) {
        return (
             <Card className="p-4 bg-muted">
                 <div className="flex items-center justify-between">
                     <div className="flex items-center gap-3">
                         <div className="w-4 h-4 rounded-sm shrink-0" style={{ backgroundColor: team1.color }} />
                         <span className="truncate flex-1 font-semibold">{team1.name}</span>
                     </div>
                     <span className="text-sm font-bold text-primary">PASSA IL TURNO</span>
                 </div>
             </Card>
        )
    }

    return (
        <Card className="p-4 space-y-2">
           <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className={cn("flex items-center gap-3 w-full md:w-2/5 border-b-2 pb-1", getWinnerClass(team1.id))}>
                <div className="w-4 h-4 rounded-sm shrink-0" style={{ backgroundColor: team1.color }} />
                <span className="truncate flex-1">{team1.name}</span>
            </div>

            <div className="flex items-center gap-2">
                <Input
                    type="number"
                    value={score1}
                    onChange={e => setScore1(e.target.value)}
                    className="w-16 text-center text-lg"
                    disabled={!isEditing}
                    min="0"
                />
                <span>-</span>
                <Input
                    type="number"
                    value={score2}
                    onChange={e => setScore2(e.target.value)}
                    className="w-16 text-center text-lg"
                    disabled={!isEditing}
                    min="0"
                />
            </div>
            
            <div className={cn("flex items-center gap-3 w-full md:w-2/5 text-right md:flex-row-reverse border-b-2 pb-1", getWinnerClass(team2.id))}>
                <div className="w-4 h-4 rounded-sm shrink-0" style={{ backgroundColor: team2.color }} />
                <span className="truncate flex-1">{team2.name}</span>
            </div>
           </div>
           <div className="flex justify-end gap-2">
                {isEditing ? (
                    <Button size="sm" onClick={handleSave}><Save className="mr-2" /> Salva</Button>
                ) : (
                    match.status === 'pending' && <Button size="sm" variant="outline" onClick={() => setIsEditing(true)}><Pencil className="mr-2" /> Modifica</Button>
                )}
           </div>
        </Card>
    )
}

const StandingsTable = ({ standings, teams, title = "Classifica" }: { standings: TeamStanding[], teams: Team[], title?: string }) => {
    const rankIcons = [<Trophy className="text-yellow-500" />, <Medal className="text-gray-400" />, <Award className="text-yellow-700" />];

    return (
        <Card className="w-full md:w-[400px] shrink-0">
            <CardHeader>
                <CardTitle>{title}</CardTitle>
            </CardHeader>
            <CardContent>
                 <ScrollArea className="h-full max-h-[calc(100dvh-250px)]">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-8">#</TableHead>
                                <TableHead>Squadra</TableHead>
                                <TableHead className="text-center">V</TableHead>
                                <TableHead className="text-center">P</TableHead>
                                <TableHead className="text-center">S</TableHead>
                                <TableHead className="text-center">P.ti</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                        {standings.map((s, index) => {
                            const team = teams.find(t => t.id === s.teamId);
                            if (!team) return null;
                            const points = s.wins * 2 + s.draws * 1;
                            return (
                                <TableRow key={s.teamId}>
                                    <TableCell className="font-bold">{index < 3 ? rankIcons[index] : s.rank}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-sm" style={{backgroundColor: team.color}} />
                                            <span className="font-semibold">{team.name}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-center">{s.wins}</TableCell>
                                    <TableCell className="text-center">{s.draws}</TableCell>
                                    <TableCell className="text-center">{s.losses}</TableCell>
                                    <TableCell className="text-center font-bold">{points}</TableCell>
                                </TableRow>
                            )
                        })}
                        </TableBody>
                    </Table>
                </ScrollArea>
            </CardContent>
        </Card>
    )
}

const EliminationBracket = ({ matches, teams, onSave, initialTeamCount }: { matches: TournamentMatch[], teams: Team[], onSave: (matchId: string, score1: number, score2: number) => void, initialTeamCount: number }) => {
    
    const rounds = matches.reduce((acc, match) => {
        if(match.isFinalsMatch || match.matchType?.includes('final')) return acc;

        const round = match.round || 0;
        if (!acc[round]) {
            acc[round] = [];
        }
        acc[round].push(match);
        return acc;
    }, {} as Record<number, TournamentMatch[]>);

    const getRoundName = (roundIndex: number, totalTeams: number): string => {
        const teamsInRound = totalTeams / (2**roundIndex);
        if (teamsInRound <= 2) return "Finale";
        if (teamsInRound <= 4) return "Semifinali";
        if (teamsInRound <= 8) return "Quarti di Finale";
        if (teamsInRound <= 16) return "Ottavi di Finale";
        return `Round ${roundIndex + 1}`;
    }

    const roundKeys = Object.keys(rounds).map(Number).sort((a,b) => a-b);
    
    // Determine the effective number of teams for naming rounds (next power of 2)
    const effectiveTotalTeams = Math.pow(2, Math.ceil(Math.log2(initialTeamCount)));

    return (
        <ScrollArea className="w-full whitespace-nowrap">
            <div className="flex gap-8 p-4 items-start">
                {roundKeys.map(roundIndex => (
                    <div key={roundIndex} className="flex flex-col gap-8 min-w-[350px]">
                        <h3 className="text-xl font-bold text-center">{getRoundName(roundIndex, effectiveTotalTeams)}</h3>
                        <div className="space-y-4">
                            {rounds[roundIndex].map(match => (
                                <MatchCard 
                                    key={match.id}
                                    match={match}
                                    teams={teams}
                                    onSave={onSave}
                                    isElimination
                                />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
            <div className="h-4"></div>
        </ScrollArea>
    );
};

const FinalsDisplay = ({ matches, teams, onSave, mode }: { matches: TournamentMatch[], teams: Team[], onSave: (matchId: string, score1: number, score2: number) => void, mode: 'elimination' | 'round-robin' }) => {
    
    // Logic for 6-team special case (round-robin final)
    if (matches.some(m => m.isFinalsMatch)) {
        const finalsMatches = matches.filter(m => m.isFinalsMatch);
        const finalistIds = Array.from(new Set(finalsMatches.flatMap(m => [m.team1Id, m.team2Id].filter((id): id is number => id !== null))));
        const finalistTeams = teams.filter(t => finalistIds.includes(t.id));

        const standingsMap: { [key: number]: { teamId: number; points: number; score: number; rank: number } } = {};
        finalistTeams.forEach(t => {
            standingsMap[t.id] = { teamId: t.id, points: 0, score: 0, rank: 0 };
        });

        finalsMatches.filter(m => m.status === 'finished').forEach(m => {
            if (m.winnerId && m.winnerId !== 'draw') {
                if(standingsMap[m.winnerId]) standingsMap[m.winnerId].points += 2;
            } else if (m.winnerId === 'draw') {
                if (m.team1Id && standingsMap[m.team1Id]) standingsMap[m.team1Id].points += 1;
                if (m.team2Id && standingsMap[m.team2Id]) standingsMap[m.team2Id].points += 1;
            }
            if (m.team1Score !== null && m.team1Id && standingsMap[m.team1Id]) standingsMap[m.team1Id].score += m.team1Score;
            if (m.team2Score !== null && m.team2Id && standingsMap[m.team2Id]) standingsMap[m.team2Id].score += m.team2Score;
        });

        const sortedStandings = Object.values(standingsMap).sort((a, b) => {
            if (b.points !== a.points) return b.points - a.points;
            return b.score - a.score;
        }).map((s, i) => ({ ...s, rank: i + 1 }));

        return (
            <div className="w-full h-full flex flex-col md:flex-row items-start justify-center gap-8 p-4">
                <div className="flex-1 w-full">
                    <Card>
                        <CardHeader><CardTitle>Fase Finale - Tutti contro tutti</CardTitle></CardHeader>
                        <CardContent className="space-y-4 p-4">
                            {finalsMatches.map(match => (
                                <MatchCard key={match.id} match={match} teams={teams} onSave={onSave} isElimination={false}/>
                            ))}
                        </CardContent>
                    </Card>
                </div>
                 <Card className="w-full md:w-[400px] shrink-0">
                    <CardHeader><CardTitle>Classifica Finale</CardTitle></CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader><TableRow><TableHead>#</TableHead><TableHead>Squadra</TableHead><TableHead className="text-center">Punti</TableHead><TableHead className="text-center">Score</TableHead></TableRow></TableHeader>
                            <TableBody>
                                {sortedStandings.map(s => {
                                    const team = teams.find(t => t.id === s.teamId);
                                    if (!team) return null;
                                    return (
                                        <TableRow key={s.teamId}><TableCell className="font-bold">{s.rank}</TableCell><TableCell><div className="flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-sm" style={{backgroundColor: team.color}} />
                                            <span className="font-semibold">{team.name}</span>
                                        </div></TableCell><TableCell className="text-center">{s.points}</TableCell><TableCell className="text-center">{s.score}</TableCell></TableRow>
                                    )
                                })}
                            </TableBody>
                        </Table>
                    </CardContent>
                 </Card>
            </div>
        );
    }
    
    // Logic for Power-of-2 finals (1st/2nd and 3rd/4th)
    const goldFinal = matches.find(m => m.matchType === 'gold-final');
    const bronzeFinal = matches.find(m => m.matchType === 'bronze-final');

    return (
        <div className="w-full h-full flex items-center justify-center">
            <Card>
                <CardHeader>
                    <CardTitle className="text-center text-2xl">Fase Finale</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6 p-6">
                    {bronzeFinal && (
                        <div>
                            <h4 className="text-lg font-semibold text-center mb-2 text-yellow-700">Finale 3°/4° Posto</h4>
                            <MatchCard match={bronzeFinal} teams={teams} onSave={onSave} isElimination={true} />
                        </div>
                    )}
                    {goldFinal && (
                         <div>
                            <h4 className="text-xl font-bold text-center mb-2 text-yellow-500">Finale 1°/2° Posto</h4>
                            <MatchCard match={goldFinal} teams={teams} onSave={onSave} isElimination={true} />
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

const TournamentWinnerDisplay = ({ winner }: { winner: Team }) => (
    <div className="w-full flex justify-center items-center h-full">
        <Card className="p-8 md:p-12 flex flex-col items-center gap-6 shadow-2xl animate-in fade-in zoom-in-75">
            <Crown className="w-16 h-16 text-yellow-500" />
            <h2 className="text-4xl font-bold text-center">Vincitore del Torneo!</h2>
            <div className="flex items-center gap-4 p-4 rounded-lg bg-muted">
                <div className="w-8 h-8 rounded-full" style={{ backgroundColor: winner.color }} />
                <span className="text-3xl font-bold">{winner.name}</span>
            </div>
        </Card>
    </div>
);


export function TournamentDisplay() {
  const { tournamentSettings, quizSettings, handleMatchResult } = useSettings();
  const { status, matches, standings, mode, winner, isFinalsActive, initialTeamCount } = tournamentSettings;

  if (status === 'setup') {
    return (
      <Card className="p-8 md:p-12 flex flex-col items-center gap-6 shadow-2xl animate-in fade-in zoom-in-75">
        <Trophy className="w-16 h-16 text-accent" />
        <h2 className="text-4xl font-bold text-center">Setup Torneo</h2>
        <p className="text-muted-foreground text-center max-w-md">
            Configura le squadre e la modalità nel pannello laterale, poi premi "Inizia Torneo" per generare il tabellone.
        </p>
      </Card>
    );
  }

  if (status === 'finished' && winner) {
    return <TournamentWinnerDisplay winner={winner} />
  }

  if (isFinalsActive) {
      return <FinalsDisplay matches={matches} teams={quizSettings.teams} onSave={handleMatchResult} mode={mode}/>;
  }
  
  if (mode === 'elimination') {
      return <EliminationBracket matches={matches} teams={quizSettings.teams} onSave={handleMatchResult} initialTeamCount={initialTeamCount} />
  }

  return (
    <div className="w-full h-full flex flex-col md:flex-row items-start justify-start gap-8 p-4">
        <div className="flex-1 w-full min-w-0">
            <Card className="h-full">
                <CardHeader>
                    <CardTitle>Tabellone Partite</CardTitle>
                </CardHeader>
                <CardContent>
                     <ScrollArea className="h-[calc(100dvh-220px)]">
                        <div className="space-y-4 p-1 pr-4">
                            {matches.map(match => (
                                <MatchCard 
                                    key={match.id} 
                                    match={match}
                                    teams={quizSettings.teams}
                                    onSave={handleMatchResult}
                                />
                            ))}
                        </div>
                    </ScrollArea>
                </CardContent>
            </Card>
        </div>
        <StandingsTable standings={standings} teams={quizSettings.teams} />
    </div>
  );
}
