import { useShallow } from "zustand/react/shallow";
import { useAppStore } from "../../../store.js";
import type { Device } from "../../../types.js";
import AddScene from "../AddScene.js";
import RecallRemove from "../RecallRemove.js";

type SceneProps = {
    sourceIdx: number;
    device: Device;
};

export default function Scene({ sourceIdx, device }: SceneProps) {
    const deviceState = useAppStore(useShallow((state) => state.deviceStates[sourceIdx][device.friendly_name]));

    return (
        <div className="grid min-w-0 items-start gap-3 @3xl:grid-cols-2">
            <div className="card card-border min-w-0 border-base-content/10 bg-base-200/50">
                <div className="@container/scene-editor card-body min-w-0 p-3 [&_.input]:w-full [&_.input]:min-w-0 [&_.range]:w-full">
                    <AddScene sourceIdx={sourceIdx} target={device} deviceState={deviceState ?? {}} />
                </div>
            </div>
            <div className="card card-border min-w-0 border-base-content/10 bg-base-200/50">
                <div className="@container card-body min-w-0 p-3">
                    <RecallRemove sourceIdx={sourceIdx} target={device} />
                </div>
            </div>
        </div>
    );
}
