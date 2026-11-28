import {
    faA,
    faArrowsLeftRightToLine,
    faArrowsRotate,
    faBatteryEmpty,
    faBatteryFull,
    faBatteryHalf,
    faBatteryQuarter,
    faBatteryThreeQuarters,
    faBell,
    faBellSlash,
    faBolt,
    faBrain,
    faCalendarDay,
    faCalendarWeek,
    faCheck,
    faCircle,
    faCircleCheck,
    faCircleExclamation,
    faCircleInfo,
    faClock,
    faCloud,
    faCloudDownloadAlt,
    faCloudRain,
    faCloudShowersHeavy,
    faCloudSunRain,
    faCog,
    faCoins,
    faCompass,
    faCube,
    faDatabase,
    faDoorClosed,
    faDoorOpen,
    faDroplet,
    faDumbbell,
    faExclamationCircle,
    faFan,
    faFaucet,
    faFaucetDrip,
    faFeather,
    faFileContract,
    faFilm,
    faFilter,
    faFlask,
    faGaugeHigh,
    faGear,
    faGraduationCap,
    faHandHoldingDollar,
    faHandPointUp,
    faHashtag,
    faHeartPulse,
    faHourglassEnd,
    faHourglassStart,
    faIcons,
    faIdBadge,
    faIndustry,
    faInfinity,
    faKey,
    faLanguage,
    faLayerGroup,
    faLightbulb,
    faLocationArrow,
    faLock,
    faLockOpen,
    faLungs,
    faMap,
    faMobileVibrate,
    faNetworkWired,
    faPalette,
    faPause,
    faPercent,
    faPerson,
    faPersonWalking,
    faPlane,
    faPlay,
    faPlugCircleXmark,
    faPlus,
    faPowerOff,
    faRadiation,
    faRadiationAlt,
    faRainbow,
    faRecycle,
    faRotate,
    faRotateLeft,
    faRuler,
    faSeedling,
    faShieldHalved,
    faSignal,
    faSliders,
    faSlidersH,
    faSmoking,
    faSnowflake,
    faStarHalfAlt,
    faStop,
    faSun,
    faTag,
    faTemperatureHigh,
    faTemperatureLow,
    faTextHeight,
    faThermometerEmpty,
    faThermometerFull,
    faThermometerHalf,
    faThermometerQuarter,
    faThermometerThreeQuarters,
    faToggleOn,
    faTowerBroadcast,
    faTriangleExclamation,
    faTurnUp,
    faUserLock,
    faUserShield,
    faVolumeHigh,
    faVolumeUp,
    faVolumeXmark,
    faWandMagicSparkles,
    faWarehouse,
    faWater,
    faWaveSquare,
    faWifi,
    faWindowMaximize,
    faX,
    faY,
    faZ,
    type IconDefinition,
} from "@fortawesome/free-solid-svg-icons";
import type { FunctionComponent, HTMLAttributes, PropsWithChildren } from "react";
import type { Zigbee2MQTTDeviceOptions } from "zigbee2mqtt";
import type { Device, DeviceState, FeatureWithAnySubFeatures } from "../../types.js";
import type { FeatureWrapperProps } from "./FeatureWrapper.js";

export interface BaseFeatureProps<T extends FeatureWithAnySubFeatures> extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
    feature: T;
    deviceValue: unknown;
    device: Device;
    onChange(value: Record<string, unknown> | unknown): Promise<void>;
    onRead?(value: Record<string, unknown> | unknown): Promise<void>;
    featureWrapperClass: FunctionComponent<PropsWithChildren<FeatureWrapperProps>>;
    minimal?: boolean;
}

export interface BaseWithSubFeaturesProps<T extends FeatureWithAnySubFeatures> extends Omit<BaseFeatureProps<T>, "deviceValue"> {
    deviceState: DeviceState | Zigbee2MQTTDeviceOptions;
}

export type TemperatureUnit = "°C" | "°F";

const ICON_MAP: Record<string, IconDefinition> = {
    action: faA,

    // #region Power / electrical
    // battery: faBatteryFull, // customized in fn
    battery_low: faBatteryEmpty,
    rms_voltage: faBolt,
    over_voltage: faBolt,
    under_voltage: faBolt,
    voltage: faBolt,
    overpower: faBolt,
    overcurrent: faBolt,
    current: faBolt,
    leakage_current: faBolt,
    reactive_energy: faBolt,
    signed_power: faBolt,
    power: faBolt,
    energy: faBolt,
    energy_produced: faBolt,
    produced_energy: faBolt,
    watt: faBolt,
    ac_frequency: faWaveSquare,
    frequency: faWaveSquare,
    power_factor: faIndustry,
    // #endregion

    // #region Temperature / climate
    cpu_temperature: faThermometerThreeQuarters,
    device_temperature: faThermometerThreeQuarters,
    heating_stop: faTemperatureHigh,
    heat_protect: faTemperatureHigh,
    warm_floor: faTemperatureHigh,
    // temperature: faTemperatureHigh, // customized in fn
    cold_water: faSnowflake,
    frost: faSnowflake,
    cool: faTemperatureLow,
    hot_water: faTemperatureHigh,
    pressure: faCloudDownloadAlt,
    // #endregion

    // #region Environment (humidity / air / gas)
    humidity: faDroplet,
    moisture: faDroplet,
    soil_moisture: faSeedling,
    co2: faCloud,
    eco2: faCloud,
    pm25: faCloud,
    pm10: faCloud,
    voc: faCloud,
    aqi: faCloud,
    air_quality: faCloud,
    hcho: faFlask,
    formaldehyd: faFlask,
    gas: faCloud,
    smoke: faSmoking,
    carbon_monoxide: faCloud,
    carbon_monoxide_value: faCloud,
    // #endregion

    // #region Water / leak / irrigation
    active_water_leak: faWater,
    water_leak: faWater,
    water: faWater,
    leakage: faWater,
    leak: faWater,
    rainwater: faCloudShowersHeavy,
    rain: faCloudRain,
    irrigation: faSeedling,
    watering: faSeedling,
    tank_level: faWater,
    tds: faWater,
    salinity: faWater,
    ph: faWater,
    orp: faWater,
    free_chlorine: faWater,
    flow: faFaucetDrip,
    // #endregion

    // #region Motion / presence / people
    away_mode: faPlane,
    mmwave: faPersonWalking,
    motionless: faPerson,
    motion: faPersonWalking,
    movement: faPersonWalking,
    moving: faPersonWalking,
    radar: faPersonWalking,
    vibration: faMobileVibrate,
    presence: faPerson,
    occupancy: faPerson,
    area1Occupancy: faPerson,
    area2Occupancy: faPerson,
    area3Occupancy: faPerson,
    area4Occupancy: faPerson,
    occupied: faPerson,
    vacancy: faPerson,
    vacant: faPerson,
    human: faPerson,
    people: faPerson,
    // #endregion

    // #region Locks / security / access
    keypad: faLock,
    child_lock: faLock,
    button_lock: faLock,
    lock_mode: faLock,
    hooks_lock: faLock,
    lock: faLock,
    pin_code: faKey,
    master_pin: faKey,
    rfid: faIdBadge,
    permission: faUserLock,
    admin: faUserShield,
    master: faUserShield,
    // #endregion

    // #region Doors / windows / contact
    garage_door: faWarehouse,
    door_state: faDoorClosed,
    door: faDoorClosed,
    window_open: faWindowMaximize,
    window: faWindowMaximize,
    // contact: faDoorClosed, // customized in fn
    fixed_window_sash: faWindowMaximize,
    // #endregion

    // #region Switches / relay / valve
    relay: faToggleOn,
    switch: faToggleOn,
    toggle: faToggleOn,
    electric_valve: faFaucet,
    valve: faFaucet,
    flow_switch: faFaucet,
    pump: faFaucet,
    // #endregion

    // #region Lighting / brightness
    led_disabled: faLightbulb,
    led: faLightbulb,
    backlight: faLightbulb,
    brightness: faSun,
    luminance: faSun,
    illuminance: faSun,
    illuminance_lux: faSun,
    illuminance_raw: faSun,
    lux_value: faSun,
    white_brightness: faSun,
    light_mode: faLightbulb,
    light: faLightbulb,
    rgb_light: faPalette,
    color: faPalette,
    color_hs: faPalette,
    color_temp: faSlidersH,
    color_temp_startup: faSlidersH,
    color_xy: faPalette,
    gradient: faRainbow,
    // #endregion

    // #region Position / orientation / distance
    orientation: faCompass,
    target_distance: faRuler,
    distance: faRuler,
    position: faPercent,
    tilt: faLocationArrow,
    direction: faLocationArrow,
    axis: faRuler,
    location_x: faRuler,
    range: faRuler,
    angle_x: faX,
    angle_y: faY,
    angle_z: faZ,
    approach_distance: faArrowsLeftRightToLine,
    side: faCube,
    // #endregion

    // #region Time / scheduling
    timestamp: faClock,
    countdown: faClock,
    timer: faClock,
    schedule: faCalendarWeek,
    weekdays: faCalendarWeek,
    monday: faCalendarWeek,
    tuesday: faCalendarWeek,
    wednesday: faCalendarWeek,
    thursday: faCalendarWeek,
    friday: faCalendarWeek,
    saturday: faCalendarWeek,
    sunday: faCalendarWeek,
    week: faCalendarWeek,
    dayTime: faClock,
    hour: faClock,
    minute: faClock,
    time_format: faClock,
    time: faClock,
    keep_time: faClock,
    uptime: faClock,
    interval: faClock,
    duration: faClock,
    delay: faClock,
    holidays_schedule: faCalendarDay,
    workdays_schedule: faCalendarDay,
    // #endregion

    // #region Scenes / effects
    gradient_scene: faFilm,
    scene: faFilm,
    individual_led_effect: faWandMagicSparkles,
    effect: faWandMagicSparkles,
    // #endregion

    // #region Audio / sound
    ringtone: faVolumeHigh,
    alarm_ringtone: faVolumeHigh,
    melody: faVolumeHigh,
    sound_volume: faVolumeHigh,
    volume: faVolumeHigh,
    buzzer: faVolumeHigh,
    beep: faVolumeHigh,
    handlesound: faVolumeHigh,
    keysound: faVolumeHigh,
    play_voice: faVolumeHigh,
    pulse_command: faVolumeHigh,
    squawk: faVolumeHigh,
    silent_mode: faVolumeHigh,
    siren_and_light: faBell,
    sound: faVolumeUp,
    // #endregion

    // #region Alerts / faults / security
    humidity_alarm: faTriangleExclamation,
    sos: faTriangleExclamation,
    broadcast_alarm: faTriangleExclamation,
    linkage_alarm: faTriangleExclamation,
    alarm: faTriangleExclamation,
    alarm_status: faTriangleExclamation,
    alarm_set_1: faTriangleExclamation,
    alarm_set_2: faTriangleExclamation,
    alarm_set_3: faTriangleExclamation,
    alert_behaviour: faTriangleExclamation,
    warning: faTriangleExclamation,
    clear_fault: faCircleCheck,
    fault: faCircleExclamation,
    faults: faCircleExclamation,
    error: faCircleExclamation,
    breaker: faCircleExclamation,
    trouble: faCircleExclamation,
    supervision: faShieldHalved,
    protection: faShieldHalved,
    power_outage_count: faPlugCircleXmark,
    tamper: faExclamationCircle,
    temperature_alarm: faTriangleExclamation,
    // #endregion

    // #region Status / state / power
    factory_reset: faPowerOff,
    restore_default: faPowerOff,
    reset_switch: faPowerOff,
    powerup_status: faPowerOff,
    do_not_disturb: faBellSlash,
    power_on_behavior: faPowerOff,
    status: faCircleInfo,
    state: faStarHalfAlt,
    enabled: faCircleCheck,
    online: faWifi,
    lifecycle: faInfinity,
    end_of_life: faRecycle,
    test: faCheck,
    testing: faFlask,
    trigger_count: faTurnUp,
    warming_up: faHourglassEnd,
    // #endregion

    // #region Connectivity / network
    wifi: faWifi,
    rssi: faWifi,
    transmit_power: faTowerBroadcast,
    radio_strength: faTowerBroadcast,
    rf_pairing: faTowerBroadcast,
    ip_address: faNetworkWired,
    // linkquality: faSignal, // customized in fn
    // #endregion

    // #region Data / update / configuration
    update_frequency: faRotate,
    refresh: faRotate,
    refresh_rate: faRotate,
    forceupdate: faRotate,
    update: faRotate,
    data_report: faDatabase,
    data: faDatabase,
    payload: faDatabase,
    config: faSliders,
    settings_reset: faSliders,
    settings: faSliders,
    setup: faSliders,
    adaptation_run_settings: faSliders,
    adaptation: faSliders,
    regulator_mode: faSliders,
    operating_mode: faSliders,
    operation_mode: faSliders,
    manual_mode: faSliders,
    automatic_mode: faSliders,
    mode: faSliders,
    options: faSliders,
    advanced: faSliders,
    algorithm: faBrain,
    control_algorithm: faBrain,
    calibration: faRuler,
    calibrate: faRuler,
    limits_calibration: faRuler,
    set_upper_limit: faRuler,
    limit: faRuler,
    level_config: faGear,
    sensitivity: faFeather,
    system_mode: faCog,
    identify: faHandPointUp,
    alarm_mode: faBell,
    // #endregion

    // #region Health
    heartbeat: faHeartPulse,
    breathing_rate: faLungs,
    pulse: faHeartPulse,
    // #endregion

    // #region Strength / force
    strength: faDumbbell,
    force: faDumbbell,
    // #endregion

    // #region Percent
    percent_state: faPercent,
    percent: faPercent,
    percentage: faPercent,
    // #endregion

    // #region Playback control
    play: faPlay,
    pause: faPause,
    stop: faStop,
    // #endregion

    // #region Restart / relaunch
    restart: faArrowsRotate,
    relaunch: faArrowsRotate,
    // #endregion

    // #region Identifiers
    serial_number: faHashtag,
    meter_id: faHashtag,
    sceneid: faHashtag,
    id: faHashtag,
    // #endregion

    // #region Grouping / layout
    group: faLayerGroup,
    zone: faLayerGroup,
    zones: faLayerGroup,
    region: faMap,
    sub_region: faMap,
    // #endregion

    // #region Contracts / production / expenses
    contract: faFileContract,
    contract_type: faFileContract,
    production: faIndustry,
    producer: faIndustry,
    prepayment: faHandHoldingDollar,
    energy_balance: faCoins,
    // #endregion

    // #region Operations
    energy_balance_add: faPlus,
    energy_balance_reset: faRotateLeft,
    energy_reset: faRotateLeft,
    water_total_reset: faRotateLeft,
    // #endregion

    // #region Generic descriptors
    model: faTag,
    name: faTag,
    type: faTag,
    station: faWarehouse,
    // #endregion

    // #region Icons / UI
    icon_application: faIcons,
    font_size: faTextHeight,
    theme: faPalette,
    language: faLanguage,
    translation: faLanguage,
    // #endregion

    // #region Learning
    learn_ir_code: faGraduationCap,
    spatial_learning: faGraduationCap,
    learning: faGraduationCap,
    // #endregion

    // #region Speed / performance
    fan_speed: faFan,
    speed: faGaugeHigh,
    supported_max_motor_speed: faGaugeHigh,
    // #endregion

    // #region Growth / feeding
    fertility: faSeedling,
    feed: faSeedling,
    // #endregion

    // #region Filters
    replace_filter: faFilter,
    filter_age: faFilter,
    filter: faFilter,
    // #endregion

    // #region Radiation
    radiation_dose_per_hour: faRadiation,
    radioactive_events_per_minute: faRadiationAlt,
    radioactive_events: faRadiationAlt,
    radiation: faRadiation,
    // #endregion

    // #region Weather general
    weather: faCloudSunRain,
    // #endregion
};

const getBatteryIcon = (level: number | undefined): [IconDefinition, className: string] => {
    let icon = faBatteryEmpty;
    let className = "";

    if (level == null) {
        return [icon, className];
    }

    if (level >= 85) {
        icon = faBatteryFull;

        className = "text-success";
    } else if (level >= 65) {
        icon = faBatteryThreeQuarters;
    } else if (level >= 40) {
        icon = faBatteryHalf;
    } else if (level >= 20) {
        icon = faBatteryQuarter;
    } else {
        icon = faBatteryEmpty;

        className = "text-error";
    }

    return [icon, className];
};

const getBatteryStateIcon = (state: string | undefined): [IconDefinition, className: string] => {
    let icon = faBatteryEmpty;
    let className = "";

    switch (state) {
        case "high": {
            icon = faBatteryFull;

            className = "text-success";
            break;
        }
        case "medium": {
            icon = faBatteryHalf;
            break;
        }
        case "low": {
            icon = faBatteryEmpty;

            className = "text-error";
            break;
        }
        case undefined:
            break;
    }

    return [icon, className];
};

const getTemperatureIcon = (temperature: number | undefined, unit: TemperatureUnit | undefined): [IconDefinition, className: string] => {
    let icon = faThermometerEmpty;
    let className = "";

    if (temperature == null) {
        return [icon, className];
    }

    if (unit === "°F") {
        temperature = (temperature - 32) / 1.8;
    }

    if (temperature >= 30) {
        icon = faThermometerFull;

        className = "text-error";
    } else if (temperature >= 25) {
        icon = faThermometerThreeQuarters;
    } else if (temperature >= 20) {
        icon = faThermometerHalf;
    } else if (temperature >= 15) {
        icon = faThermometerQuarter;
    } else if (temperature < 5) {
        icon = faThermometerEmpty;

        className = "text-info";
    }

    return [icon, className];
};

export const getLinkQualityIcon = (linkQuality: number | undefined): [IconDefinition, className: string] => {
    let className = "";

    if (linkQuality != null) {
        if (linkQuality < 75) {
            className = "text-error";
        } else if (linkQuality < 125) {
            className = "text-warning";
        } else if (linkQuality > 200) {
            className = "text-success";
        }
    }

    return [faSignal, className];
};

export const getFeatureIcon = (name: string, value: unknown, unit?: unknown, fallback?: IconDefinition): [IconDefinition, string] => {
    let icon: IconDefinition | undefined;
    let className = "";
    name = name.replace("analog_in_", "").replace("analog_out_", "");

    switch (name) {
        case "linkquality": {
            [icon, className] = getLinkQualityIcon(value as number);
            break;
        }
        case "battery": {
            [icon, className] = getBatteryIcon(value as number);
            break;
        }
        case "battery_state": {
            [icon, className] = getBatteryStateIcon(value as string);
            break;
        }
        case "battery_low":
        case "carbon_monoxide":
        case "end_of_life":
        case "fault":
        case "gas":
        case "water_leak":
        case "tamper": {
            if (value) {
                className = "text-error";
            }

            break;
        }
        case "faults": {
            if (Array.isArray(value) && value.length > 0) {
                className = "text-error";
            }

            break;
        }
        case "temperature":
        case "local_temperature": {
            [icon, className] = getTemperatureIcon(value as number, unit as TemperatureUnit);
            break;
        }
        case "humidity": {
            if (value != null && (value as number) > 60) {
                className = "text-info";
            }

            break;
        }
        case "contact": {
            icon = value ? faDoorClosed : faDoorOpen;

            if (!value) {
                className = "text-primary";
            }

            break;
        }
        case "occupancy":
        case "area1Occupancy":
        case "area2Occupancy":
        case "area3Occupancy":
        case "area4Occupancy":
        case "presence":
        case "testing": {
            if (value) {
                className = "text-warning";
            }

            break;
        }
        case "water":
        case "vibration": {
            if (value) {
                className = "text-primary";
            }

            break;
        }
        case "warming_up": {
            if (value) {
                className = "text-warning";
                icon = faHourglassStart;
            }

            break;
        }
        case "ringtone":
        case "alarm_ringtone": {
            switch (value) {
                case "mute":
                case "muted":
                case "OFF": {
                    icon = faVolumeXmark;

                    break;
                }
            }

            break;
        }
        case "silent_mode": {
            switch (value) {
                case "active":
                case "ON": {
                    icon = faVolumeXmark;
                }
            }

            break;
        }
        case "child_lock": {
            switch (value) {
                case "UNLOCK": {
                    icon = faLockOpen;
                    break;
                }
            }

            break;
        }
        default: {
            if (name.includes("cyclic")) {
                icon = faInfinity;
            }

            break;
        }
    }

    if (icon) {
        return [icon, className];
    }

    icon = ICON_MAP[name];

    return icon ? [icon, className] : fallback ? [fallback, "text-base-content/50"] : [faCircle, "opacity-0"];
};

export const getFeatureKey = (feature: FeatureWithAnySubFeatures) =>
    `${feature.type}-${feature.name}-${feature.label}-${feature.property}-${feature.access}-${feature.category}-${feature.endpoint}`;

export function clampList<T>(list: T[], min: number | undefined, max: number | undefined, buildDefault: (min: number) => T[]) {
    if (min !== undefined && list.length < min) {
        const resizedValue = buildDefault(min);

        for (let i = 0; i < list.length; i++) {
            resizedValue[i] = list[i];
        }

        return resizedValue;
    }

    if (max !== undefined && list.length > max) {
        return list.slice(0, max);
    }

    return list;
}

export const FEATURE_LIST_CLASS_NAME =
    "@container/device-exposes list min-w-0 rounded-field border border-base-content/10 bg-base-200/30 [&_.list-row:where(:nth-child(even))]:bg-base-content/3 [&_.list-row:hover]:bg-primary/8 [&_.list-row:focus-within]:bg-primary/8 motion-safe:[&_.list-row]:transition-colors motion-safe:[&_.list-row]:duration-300 motion-safe:[&_.list-row]:ease-in-out [&_.btn.tooltip]:tooltip-end [&_.btn.tooltip:before]:max-w-40 [&_.btn.tooltip:before]:whitespace-normal";
