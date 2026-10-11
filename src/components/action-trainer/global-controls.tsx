
"use client";

import { useSettings, type Config, type AppSettings } from "@/contexts/settings-context";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Volume2, VolumeX, Music, Save, Upload, FolderUp, Mic, FileCog } from "lucide-react";
import React, { useState, useRef, useEffect } from "react";
import { Switch } from "../ui/switch";
import { Slider } from "../ui/slider";

export function MediaPanel() {
  const {
    musicSettings, setMusicSettings,
    voiceSettings, setVoiceSettings
  } = useSettings();

  const { isMuted, isPlaying, loop } = musicSettings;
  const musicFileInputRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (audioRef.current) {
        audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  const handleMusicUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setMusicSettings(prev => ({...prev, src: url}));
    }
  };

  const toggleMute = () => {
    setMusicSettings(prev => ({...prev, isMuted: !prev.isMuted}));
  }
  
  const handlePlayPause = () => {
    if(!musicSettings.src) return;

    if (isPlaying) {
      audioRef.current?.pause();
    } else {
      audioRef.current?.play().catch(e => console.error("Error playing music:", e));
    }
  };

  return (
    <div className="space-y-4">
      {musicSettings.src && (
        <audio 
          ref={audioRef} 
          src={musicSettings.src} 
          onPlay={() => setMusicSettings(prev => ({...prev, isPlaying: true}))}
          onPause={() => setMusicSettings(prev => ({...prev, isPlaying: false}))}
          onEnded={() => { if (!loop) setMusicSettings(prev => ({...prev, isPlaying: false}))}}
          loop={loop}
        />
      )}
      <div className="space-y-2">
        <Label>Music & Sounds</Label>
        <div className="flex flex-col sm:flex-row gap-2">
            <Button variant="outline" size="icon" onClick={() => musicFileInputRef.current?.click()} >
                <Upload className="w-4 h-4" />
                <span className="sr-only">Upload Music</span>
            </Button>
            <input type="file" accept="audio/*" ref={musicFileInputRef} onChange={handleMusicUpload} className="hidden" />

            <Button variant="outline" size="icon" onClick={toggleMute}>
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                <span className="sr-only">{isMuted ? "Unmute" : "Mute"}</span>
            </Button>
            <Button variant="outline" onClick={handlePlayPause} className="flex-1" disabled={!musicSettings.src}>
                <Music className="mr-2 h-4 w-4" />
                {isPlaying ? "Pause" : "Play"}
            </Button>
        </div>
        <div className="flex items-center space-x-2 pt-2">
          <Switch 
            id="music-loop" 
            checked={loop} 
            onCheckedChange={(checked) => setMusicSettings(prev => ({ ...prev, loop: checked }))} 
            disabled={!musicSettings.src}
          />
          <Label htmlFor="music-loop">Loop Music</Label>
        </div>
      </div>
      <div className="space-y-2">
        <Label className="flex items-center gap-2">
          <Mic className="w-4 h-4 text-primary" />
          Voci (Text-to-Speech)
        </Label>
        <div className="flex items-center space-x-2">
          <Switch
            id="voice-enabled"
            checked={voiceSettings.enabled}
            onCheckedChange={(checked) => setVoiceSettings(prev => ({ ...prev, enabled: checked }))}
          />
          <Label htmlFor="voice-enabled">Announce voice</Label>
        </div>
        {voiceSettings.enabled && (
          <div className="space-y-2 pl-1">
            <div className="flex items-center space-x-2">
              <Switch
                id="voice-timer"
                checked={voiceSettings.announceTimer}
                onCheckedChange={(checked) => setVoiceSettings(prev => ({ ...prev, announceTimer: checked }))}
              />
              <Label htmlFor="voice-timer" className="text-sm font-normal">Segmenti del timer</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="voice-quiz"
                checked={voiceSettings.announceQuiz}
                onCheckedChange={(checked) => setVoiceSettings(prev => ({ ...prev, announceQuiz: checked }))}
              />
              <Label htmlFor="voice-quiz" className="text-sm font-normal">Esiti del quiz</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="voice-scoreboard"
                checked={voiceSettings.announceScoreboard}
                onCheckedChange={(checked) => setVoiceSettings(prev => ({ ...prev, announceScoreboard: checked }))}
              />
              <Label htmlFor="voice-scoreboard" className="text-sm font-normal">Vincitore scoreboard</Label>
            </div>
            <div className="space-y-1">
              <Label htmlFor="voice-rate" className="text-sm font-normal">
                Velocità: {voiceSettings.rate.toFixed(1)}x
              </Label>
              <Slider
                id="voice-rate"
                min={0.5}
                max={2}
                step={0.1}
                value={[voiceSettings.rate]}
                onValueChange={([v]) => setVoiceSettings(prev => ({ ...prev, rate: v }))}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function ConfigPanel() {
  const {
    loadConfig,
    timerSettings, arrowSettings, trafficLightSettings, quizSettings
  } = useSettings();

  const [configName, setConfigName] = useState("");
  const configFileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleSaveConfig = () => {
    if (!configName) {
        toast({ title: "Error", description: "Please enter a name for the configuration.", variant: "destructive" });
        return;
    }
    
    const settingsToSave: AppSettings = {
        timer: { sequence: timerSettings.sequence },
        arrows: { sequence: arrowSettings.sequence, interval: arrowSettings.interval },
        trafficLight: { 
          colorMode: trafficLightSettings.colorMode, 
          timingMode: trafficLightSettings.timingMode,
          fixedInterval: trafficLightSettings.fixedInterval,
          randomMin: trafficLightSettings.randomMin,
          randomMax: trafficLightSettings.randomMax,
          sequence: trafficLightSettings.sequence,
        },
        quiz: { 
          questions: quizSettings.questions.map(({ text, options, correctAnswerIndex }) => ({ text, options, correctAnswerIndex })),
          teams: quizSettings.teams.map(({ name }) => ({ name }))
        }
    };
    
    const newConfig: Config = {
        name: configName,
        settings: settingsToSave,
    };
    
    try {
        const configString = JSON.stringify(newConfig, null, 2);
        const blob = new Blob([configString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${configName}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        setConfigName("");
        toast({ title: "Success", description: `Configuration "${configName}" saved to file.` });
    } catch (error) {
        console.error("Failed to save configuration:", error);
        toast({ title: "Error", description: "Could not save the configuration file.", variant: "destructive" });
    }
  }
  
  const handleLoadFileClick = () => {
    configFileInputRef.current?.click();
  }

  const handleLoadConfigFromFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
        return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const content = event.target?.result as string;
            if (!content) throw new Error("File is empty");
            
            const loadedConfig: Config = JSON.parse(content);
            
            if (!loadedConfig.name || !loadedConfig.settings) {
                throw new Error("Invalid configuration file format.");
            }
            
            loadConfig(loadedConfig);
            toast({ title: "Success", description: `Configuration "${loadedConfig.name}" loaded.` });

        } catch (error) {
            console.error("Failed to load or parse configuration file:", error);
            const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
            toast({ title: "Error", description: `Could not load configuration. ${errorMessage}`, variant: "destructive" });
        }
    };
    reader.onerror = () => {
         toast({ title: "Error", description: "Failed to read the file.", variant: "destructive" });
    }
    reader.readAsText(file);
    
    e.target.value = '';
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label className="flex items-center gap-2">
          <FileCog className="w-4 h-4 text-secondary" />
          Configuration
        </Label>
        <p className="text-xs text-muted-foreground">
          Salva o ricarica Timer, Arrows, Semaforo e Quiz in un file JSON.
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
            <Dialog>
                <DialogTrigger asChild>
                    <Button variant="outline" className="flex-1">
                        <Save className="mr-2 h-4 w-4" /> Save
                    </Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Save Configuration to File</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <Label htmlFor="config-name">File Name (without extension)</Label>
                        <Input id="config-name" value={configName} onChange={(e) => setConfigName(e.target.value)} />
                    </div>
                    <DialogFooter>
                        <DialogClose asChild>
                           <Button onClick={handleSaveConfig} type="submit" disabled={!configName}>Save</Button>
                        </DialogClose>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            <Button onClick={handleLoadFileClick} variant="outline" className="flex-1">
                <FolderUp className="mr-2 h-4 w-4" /> Load
            </Button>
            <input 
                type="file" 
                accept=".json,application/json" 
                ref={configFileInputRef} 
                onChange={handleLoadConfigFromFile} 
                className="hidden" 
            />
        </div>
      </div>
    </div>
  );
}
