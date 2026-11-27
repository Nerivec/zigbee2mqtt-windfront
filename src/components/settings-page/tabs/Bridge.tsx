import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useShallow } from "zustand/react/shallow";
import { useAppStore } from "../../../store.js";
import CopyableJson from "../../value-decorators/CopyableJson.js";

type BridgeProps = { sourceIdx: number };

export default function Bridge({ sourceIdx }: BridgeProps) {
    const { t } = useTranslation("settings");
    const bridgeInfo = useAppStore(useShallow((state) => state.bridgeInfo[sourceIdx]));
    const json = useMemo(() => JSON.stringify(bridgeInfo, null, 4), [bridgeInfo]);
    return <CopyableJson json={json} label={t(($) => $.bridge)} heightClassName="h-[max(14rem,65dvh)]" />;
}
