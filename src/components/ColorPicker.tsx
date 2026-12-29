import { hexToRgb, rgbToHex, taskColors, type Rgb } from '../data/colors';

const channels = ['Czerwony', 'Zielony', 'Niebieski'] as const;

interface ColorPickerProps {
  color: string;
  onChange: (color: string) => void;
}

export function ColorPicker({ color, onChange }: ColorPickerProps) {
  const rgb = hexToRgb(color);

  /** Bieżący kolor ze zmienioną jedną składową. */
  function withChannel(index: number, value: number): string {
    const next: Rgb = [...rgb];
    next[index] = Math.min(255, Math.max(0, value));
    return rgbToHex(next);
  }

  return (
    <fieldset>
      <legend>Kolor</legend>
      <div className="choices colors">
        {taskColors.map(({ value, name }) => (
          <button
            key={value}
            type="button"
            className="choice"
            style={{ background: value }}
            aria-label={name}
            aria-pressed={value === color}
            onClick={() => onChange(value)}
          />
        ))}
      </div>
      {channels.map((name, index) => (
        <div key={name} className="channel">
          <span aria-hidden="true">{name}</span>
          <input
            type="range"
            min={0}
            max={255}
            value={rgb[index]}
            aria-label={name}
            style={{
              background: `linear-gradient(to right, ${withChannel(index, 0)}, ${withChannel(index, 255)})`,
            }}
            onChange={(event) => onChange(withChannel(index, event.target.valueAsNumber))}
          />
          <input
            type="text"
            inputMode="numeric"
            value={rgb[index]}
            aria-label={`${name}, wartość od 0 do 255`}
            onFocus={(event) => event.target.select()}
            onChange={(event) =>
              onChange(withChannel(index, Number(event.target.value.replace(/\D/g, ''))))
            }
          />
        </div>
      ))}
    </fieldset>
  );
}
