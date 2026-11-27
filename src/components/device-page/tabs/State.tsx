import { useTranslation } from "react-i18next";
import { useShallow } from "zustand/react/shallow";
import { useAppStore } from "../../../store.js";
import CopyableJson from "../../value-decorators/CopyableJson.js";

type StatesProps = {
    sourceIdx: number;
    friendlyName: string;
};

export default function State({ sourceIdx, friendlyName }: StatesProps) {
    const deviceState = useAppStore(useShallow((state) => state.deviceStates[sourceIdx][friendlyName]));

    const { t } = useTranslation("devicePage");

    return (
        <CopyableJson json={JSON.stringify(deviceState ?? {}, null, 4)} label={t(($) => $.state)} heightClassName="h-[clamp(14rem,52dvh,40rem)]" />
    );
}
