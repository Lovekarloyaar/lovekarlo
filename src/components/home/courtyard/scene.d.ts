export interface MountedCourtyardScene {
  coupleController: {
    setAction: (actionId?: string, emitEvent?: boolean) => void;
    getAction: () => string;
    setEra: (eraId?: string, emitEvent?: boolean) => void;
    getEra: () => string;
  };
  dispose: () => void;
}

export function mountCourtyardScene(container: HTMLElement): MountedCourtyardScene;
