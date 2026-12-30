import type { SceneProps } from './sceneTypes';
import type { SkinnedSceneProps } from './scenes/skins';
import { CountScene } from './scenes/CountScene';
import { FerryScene } from './scenes/FerryScene';
import { BirdScene } from './scenes/BirdScene';
import { SizesScene } from './scenes/SizesScene';
import { LengthsScene } from './scenes/LengthsScene';
import { ShapesScene } from './scenes/ShapesScene';
import { PairsScene } from './scenes/PairsScene';
import { AddScene, SubScene } from './scenes/ArithmeticScenes';
import { HoneyScene, ColumnsScene } from './scenes/HoneyScenes';
import { CombScene, ScalesScene, LineScene, StripsScene, RunScene, PollenScene, HopsScene, StepsScene } from './scenes/AdvanceScenes';
import { CrossScene, CluesScene, TableScene, AddendsScene, SignsScene, NotesScene } from './scenes/PuzzleScenes';
import { YearScene, BoardScene, WeeksScene } from './scenes/DayScenes';
import { PurseScene, TillScene, StackScene, ShopScene } from './scenes/MarketScenes';
import { GalleryScene, LetteredScene, PictureScene, PiecesScene, SolidScene, StrokesScene, SymbolsScene, TilesScene } from './scenes/ShapeScenes';
import { BalanceScene, DialScene, JugScene, MeasuresScene, PacksScene, RulerScene, ThingsScene, TwoUnitsScene, UnitsScene } from './scenes/MeasureScenes';
import { BarsScene, FiguresScene, FracScene, PartsScene, PathScene, PlatesScene, SetScene } from './scenes/FractionScenes';
import { ChartScene, WatchScene } from './scenes/DataScenes';
import { TrailScene, WeekScene, ClockScene, CalendarScene, StoryScene } from './scenes/TimeScenes';

/**
 * Chooses the activity renderer for a question's scene type. `skin` (adventure mini levels)
 * only changes the look; scenes it does not fit ignore it.
 */
export function SceneView(props: SkinnedSceneProps) {
  switch (props.q.scene.type) {
    case 'count': return <CountScene {...props} />;
    case 'ferry': return <FerryScene {...props} />;
    case 'birds': return <BirdScene {...props} />;
    case 'sizes': return <SizesScene {...props} />;
    case 'lengths': return <LengthsScene {...props} />;
    case 'shapes': return <ShapesScene {...props} />;
    case 'pairs': return <PairsScene {...props} />;
    case 'add': return <AddScene {...props} />;
    case 'subtract': return <SubScene {...props} />;
    case 'trail': return <TrailScene {...props} />;
    case 'week': return <WeekScene {...props} />;
    case 'clock': return <ClockScene {...props} />;
    case 'calendar': return <CalendarScene {...props} />;
    case 'story': return <StoryScene {...props} />;
    case 'honey': return <HoneyScene {...props} />;
    case 'columns': return <ColumnsScene {...props} />;
    case 'comb': return <CombScene {...props} />;
    case 'scales': return <ScalesScene {...props} />;
    case 'line': return <LineScene {...props} />;
    case 'strips': return <StripsScene {...props} />;
    case 'run': return <RunScene {...props} />;
    case 'pollen': return <PollenScene {...props} />;
    case 'hops': return <HopsScene {...props} />;
    case 'steps': return <StepsScene {...props} />;
    case 'cross': return <CrossScene {...props} />;
    case 'clues': return <CluesScene {...props} />;
    case 'table': return <TableScene {...props} />;
    case 'addends': return <AddendsScene {...props} />;
    case 'signs': return <SignsScene {...props} />;
    case 'notes': return <NotesScene {...props} />;
    case 'year': return <YearScene {...props} />;
    case 'board': return <BoardScene {...props} />;
    case 'weeks': return <WeeksScene {...props} />;
    case 'purse': return <PurseScene {...props} />;
    case 'till': return <TillScene {...props} />;
    case 'stack': return <StackScene {...props} />;
    case 'shop': return <ShopScene {...props} />;
    case 'gallery': return <GalleryScene {...props} />;
    case 'picture': return <PictureScene {...props} />;
    case 'solid': return <SolidScene {...props} />;
    case 'tiles': return <TilesScene {...props} />;
    case 'pieces': return <PiecesScene {...props} />;
    case 'symbols': return <SymbolsScene {...props} />;
    case 'strokes': return <StrokesScene {...props} />;
    case 'lettered': return <LetteredScene {...props} />;
    case 'ruler': return <RulerScene {...props} />;
    case 'dial': return <DialScene {...props} />;
    case 'balance': return <BalanceScene {...props} />;
    case 'jug': return <JugScene {...props} />;
    case 'things': return <ThingsScene {...props} />;
    case 'units': return <UnitsScene {...props} />;
    case 'measures': return <MeasuresScene {...props} />;
    case 'packs': return <PacksScene {...props} />;
    case 'twoUnits': return <TwoUnitsScene {...props} />;
    case 'parts': return <PartsScene {...props} />;
    case 'figures': return <FiguresScene {...props} />;
    case 'frac': return <FracScene {...props} />;
    case 'bars': return <BarsScene {...props} />;
    case 'path': return <PathScene {...props} />;
    case 'set': return <SetScene {...props} />;
    case 'plates': return <PlatesScene {...props} />;
    case 'watch': return <WatchScene {...props} />;
    case 'chart': return <ChartScene {...props} />;
  }
}

/** The child is still busy with the honey shelves or the comb, so the keypad can wait. */
export function handsBusy(q: SceneProps['q'], work: Record<string, unknown>): boolean {
  const s = q.scene;
  const done = (k: string) => (typeof work[k] === 'number' ? (work[k] as number) : 0);
  if (s.type === 'columns') return !s.smudge && done('step') < s.digits;
  if (s.type === 'hops') return s.from + (Array.isArray(work.hops) ? (work.hops as number[]).reduce((a, h) => a + h, 0) : 0) !== s.to;
  const put = Array.isArray(work.put) ? (work.put as number[]).reduce((a, h) => a + h, 0) : 0;
  if (s.type === 'balance') return put !== s.grams;
  if (s.type === 'jug') return s.mode === 'cups' && put !== s.size;
  // the treats are shared out first, then counted
  if (s.type === 'plates') return done('rounds') * s.plates < s.total;
  if (s.type !== 'comb' || s.grid === 'area') return false;
  if (s.mode === 'fill') return s.grid === 'hex' ? done('filled') < s.rows : !work.turned;
  return s.mode === 'build' ? done('rows') !== s.rows || done('cells') !== s.cells : false;
}

/** Plain worksheet questions whose picture is not needed (text says it all). */
export function needsPictureInPlain(q: SceneProps['q']): boolean {
  if (q.plainPicture) return true;
  // time-setting and ordering questions need their items/clock even in plain form
  return q.answer.kind === 'time' || (q.scene.type === 'shapes' && q.scene.mode !== 'compose') || q.scene.type === 'week' && q.answer.kind === 'order';
}
