
"use client";

import { useSettings } from "@/contexts/settings-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Play, Pause, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Separator } from "../ui/separator";
import { Textarea } from "../ui/textarea";
import { useToast } from "@/hooks/use-toast";

const parseSequence = (seq: string) => {
  return seq.split(/[\s,]+/).map(s => parseFloat(s)).filter(n => !isNaN(n) && n > 0);
};

export function TrafficLightControls() {
  const { trafficLightSettings, setTrafficLightSettings, handleTrafficLightStartPause } = useSettings();
  const { colorMode, timingMode, fixedInterval, randomMin, randomMax, sequence, isRunning } = trafficLightSettings;
  const { toast } = useToast();

  const handleStartPause = () => {
    handleTrafficLightStartPause();
  };

  const handleReset = () => {
    setTrafficLightSettings(prev => ({
      ...prev,
      isRunning: false,
      currentColor: "green",
      sequenceIndex: 0,
    }));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Traffic Light Settings</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
            <Label>Color Sequence Mode</Label>
            <RadioGroup 
                value={colorMode} 
                onValueChange={(value) => setTrafficLightSettings(prev => ({...prev, colorMode: value as "predefined" | "random", isRunning: false}))}
                className="flex gap-4"
                disabled={isRunning}
            >
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="predefined" id="predefined" />
                    <Label htmlFor="predefined">Predefined</Label>
                </div>
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="random" id="random" />
                    <Label htmlFor="random">Random</Label>
                </div>
            </RadioGroup>
        </div>

        <Separator />
        
        <div className="space-y-2">
            <Label>Timing Mode</Label>
             <Select 
                value={timingMode} 
                onValueChange={(value) => setTrafficLightSettings(prev => ({...prev, timingMode: value as any, isRunning: false}))}
                disabled={isRunning}
            >
                <SelectTrigger>
                    <SelectValue placeholder="Select timing mode" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="fixed">Fixed Interval</SelectItem>
                    <SelectItem value="random">Random Range</SelectItem>
                    <SelectItem value="sequence">Sequence</SelectItem>
                </SelectContent>
            </Select>
        </div>
        
        {timingMode === 'fixed' && (
           <div className="space-y-2 animate-in fade-in">
             <Label htmlFor="light-interval">Interval (seconds)</Label>
             <Input
               id="light-interval"
               type="number"
               value={fixedInterval}
               onChange={(e) => setTrafficLightSettings(prev => ({...prev, fixedInterval: parseFloat(e.target.value) || 1}))}
               min="0.1"
               step="0.1"
               disabled={isRunning}
             />
           </div>
        )}

        {timingMode === 'random' && (
            <div className="space-y-4 animate-in fade-in">
                <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-2">
                        <Label htmlFor="random-min">Min (sec)</Label>
                        <Input
                            id="random-min"
                            type="number"
                            value={randomMin}
                            onChange={(e) => setTrafficLightSettings(prev => ({...prev, randomMin: parseFloat(e.target.value) || 0.1}))}
                            min="0.1"
                            step="0.1"
                            disabled={isRunning}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="random-max">Max (sec)</Label>
                        <Input
                            id="random-max"
                            type="number"
                            value={randomMax}
                            onChange={(e) => setTrafficLightSettings(prev => ({...prev, randomMax: parseFloat(e.target.value) || 1}))}
                            min="0.1"
                            step="0.1"
                            disabled={isRunning}
                        />
                    </div>
                </div>
            </div>
        )}

        {timingMode === 'sequence' && (
             <div className="space-y-2 animate-in fade-in">
                <Label htmlFor="interval-sequence">Interval Sequence (seconds)</Label>
                <Textarea
                    id="interval-sequence"
                    placeholder="e.g., 2, 5, 1.5"
                    value={sequence}
                    onChange={(e) => setTrafficLightSettings(prev => ({...prev, sequence: e.target.value}))}
                    rows={2}
                    disabled={isRunning}
                />
                <p className="text-xs text-muted-foreground">Enter durations separated by comma or space.</p>
            </div>
        )}


        <div className="grid grid-cols-2 gap-2 pt-4">
          <Button onClick={handleStartPause} variant="secondary">
            {isRunning ? <Pause className="mr-2" /> : <Play className="mr-2" />}
            {isRunning ? "Pause" : "Start"}
          </Button>
          <Button onClick={handleReset} variant="outline">
            <RefreshCw className="mr-2" />
            Reset
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
