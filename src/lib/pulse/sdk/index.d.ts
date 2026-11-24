declare class BaseObject<T = any> {
    constructor(options?: T);
    private static instance;
    protected options: T;
    /**
     * 创建单例对象
     */
    static create(options?: any): BaseObject<any>;
    /**
     * 销毁数据
     */
    destroy(): void;
}

declare class BasePlugin<T = any> extends BaseObject<T> {
    constructor(options?: T);
    /** 插件名称 */
    static name: string;
    /** 插件集合 */
    protected plugins: Set<PluginType>;
    /** 插件使用宿主 */
    protected caller: PluginType;
    /**
     * 插件安装
     */
    protected install(obj: this): void;
    /**
     * 使用插件
     * @param plugin 插件实例
     * @returns this
     */
    use(plugin: PluginType): this;
    /**
     * 卸载插件
     * @param plugin 插件实例
     */
    unuse(plugin?: PluginType): void;
    /**
     * 销毁数据
     */
    destroy(): void;
}

declare class CameraEngine extends Plugin_2<CameraEngineOptions> {
    constructor(options?: CameraEngineOptions);
    static name: string;
    static create(options?: CameraEngineOptions): CameraEngine;
    static MSG: {
        CONNECT_FAIL: string;
        ELEMENT_FAIL: string;
    };
    stream: MediaStream;
    element: HTMLVideoElement;
    deviceId: string;
    rotate: number;
    protected resolution: {
        width: {
            min: number;
            ideal: number;
            max: number;
        };
        height: {
            min: number;
            ideal: number;
            max: number;
        };
    };
    protected client: {
        width: number;
        height: number;
    };
    /**
     * 设置最佳分辨率
     */
    protected setIdealResolution(res: CameraResolution): void;
    /**
     * 停止推流
     */
    stopStream(): Promise<PromiseResponseData<any>>;
    /**
     * 开始推流
     * @param deviceId 设备ID
     */
    startStream(deviceId?: string): Promise<PromiseResponseData<any>>;
    /**
     * 相机内容预览
     * @param element 预览元素
     */
    preview(element?: HTMLVideoElement | string): Promise<PromiseResponseData<any>>;
    /**
     * 切换画面角度
     * @param rotate 旋转角度，必须是90的整数倍
     */
    switchRotate(rotate?: number): Promise<PromiseResponseData<any>>;
    /**
     * 切换分辨率
     * @param res 分辨率
     */
    switchResolution(res: CameraResolution): Promise<PromiseResponseData<any>>;
    /**
     * 切换摄像头设备
     * @param deviceId 设备ID
     */
    switchDevice(deviceId?: string): Promise<PromiseResponseData<any>>;
    /**
     * 获取摄像头列表
     */
    getDeviceList(): Promise<PromiseResponseData<MediaDeviceInfo[]>>;
    /**
     * 视频截图
     * @description 截图实际尺寸和摄像头分辨率有关系
     */
    screenshot(): Promise<PromiseResponseData<string>>;
    /**
     * 销毁实例
     */
    destroy(): void;
}

declare interface CameraEngineOptions {
    /** 预览元素 */
    element?: HTMLVideoElement | string;
    /** 画面旋转角度，必须是90的整数倍 */
    rotate?: number;
    /** 分辨率，默认1920*1080 */
    resolution?: CameraResolution;
    /** 图像类型，默认png */
    type?: 'png' | 'webp';
}

declare interface CameraResolution {
    /** 宽度 max:3840 min:640 */
    width?: number;
    /** 高度 max:2880 min:480 */
    height?: number;
}

declare interface CloseSocketOptions {
    /** 关闭状态号 */
    code?: number;
    /** 关闭原因 */
    reason?: string;
}

/**
 * 创建失败响应数据
 * @param data 响应返回数据
 */
declare function createFailResponse(res?: ResponseData): {
    message: string;
    data: any;
    code: number;
};

/**
 * 创建成功响应数据
 * @param data 响应返回数据
 */
declare function createSuccessResponse(res?: ResponseData): {
    message: string;
    data: any;
    code: number;
};

declare class Debounce {
    private timer;
    /**
     * 执行防抖，一定时间内，只有最后一次操作
     * @param {Function} func 要执行的回调函数
     * @param {Number} wait 延时的时间
     * @param {Boolean} immediate 是否立即执行
     */
    exec(func: Function, wait?: number, immediate?: boolean): void;
}

export declare class Engine extends BasePlugin<EngineOptions> {
    constructor(options?: EngineOptions);
    static name: string;
    static create(options?: EngineOptions): Engine;
    protected http: Http;
    face: FaceEngine;
    pulse: PulseEngine;
    tongue: TongueEngine;
    /**
     * 舌/面检查
     * @param params 参数
     */
    checkTongueFace(params?: RequestCheckTongueFaceParams): Promise<_qihuangai_utils.PromiseResponseData<any>>;
    /**
     * 报告分析
     * @param params 参数
     */
    reportAnalysis(params?: RequestReportAnalysisParams): Promise<_qihuangai_utils.PromiseResponseData<any>>;
    destroy(): void;
}

declare interface EngineOptions {
    /** Store选项 */
    store?: StoreOptions;
    /** Http选项 */
    http?: HttpOptions;
    /** CameraEngine选项 */
    camera?: CameraEngineOptions;
    /** FaceEngine选项 */
    face?: FaceEngineOptions;
    /** TongueEngine选项 */
    tongue?: TongueEngineOptions;
    /** PulseEngine选项 */
    pulse?: PulseEngineOptions;
}

declare class EventEmitter {
    /**
     * 创建事件实例
     */
    constructor();
    /** 事件集合 */
    protected events: EventEmitters;
    /**
     * 监听事件
     * @param name 事件名称
     * @param callback 事件回调
     */
    on(name: string, callback: EventEmitterCallback): void;
    /**
     * 监听事件
     * @param name 事件名称
     * @param callback 事件回调
     */
    once(name: string, callback: EventEmitterCallback): void;
    /**
     * 取消监听事件
     * @param name 事件名称
     * @param callback 事件回调
     */
    off(name?: string, callback?: any): void;
    /**
     * 执行事件
     * @param name 事件名称
     * @param data 事件回调数据
     */
    emit(name: string, data?: any): void;
}

declare type EventEmitterCallback = (event: any) => void;

declare interface EventEmitters {
    [key: string]: Set<any>;
}

declare class EventObject<T = any> extends EventEmitter {
    constructor(options?: T);
    private static instance;
    protected options: T;
    /**
     * 创建单例对象
     */
    static create(options?: any): EventObject<any>;
    /**
     * 销毁数据
     */
    destroy(): void;
}

declare class FaceEngine extends Plugin_2<FaceEngineOptions> {
    constructor(options?: FaceEngineOptions);
    static name: string;
    static create(options?: FaceEngineOptions): FaceEngine;
    camera: CameraEngine;
    /** 缓存数据 */
    store: Store<StoreData> & StoreData;
    /**
     * 开始拍照
     * @param params 参数
     */
    start(params?: {
        pos?: FacePosition;
    }): Promise<_qihuangai_utils.PromiseResponseData<string>>;
    destroy(): void;
}

declare interface FaceEngineOptions extends CameraEngineOptions {
    /** Store选项 */
    store: StoreOptions;
}

declare type FacePosition = 'front' | 'left' | 'right';

/**
 * 首字母大写
 * @param str 字符内容
 * @param restLower 剩余字符小写，默认true
 */
declare function firstLetterToUpperCase(str: string, restLower?: boolean): string;

declare class Http extends EventObject<HttpOptions> {
    constructor(options?: HttpOptions);
    static create(options?: HttpOptions): Http;
    /**
     * 发送请求
     */
    request(config: HttpRequestConfig): Promise<PromiseResponseData<any>>;
    /**
     * 发送POST请求
     */
    post(url: string, data?: HttpRequestData, config?: HttpRequestConfig): Promise<PromiseResponseData<any>>;
    /**
     * 发送DELETE请求
     */
    delete(url: string, params?: HttpRequestParams, config?: HttpRequestConfig): Promise<PromiseResponseData<any>>;
    /**
     * 发送PUT请求
     */
    put(url: string, data?: HttpRequestData, config?: HttpRequestConfig): Promise<PromiseResponseData<any>>;
    /**
     * 发送GET请求
     */
    get(url: string, params?: HttpRequestParams, config?: HttpRequestConfig): Promise<PromiseResponseData<any>>;
}

declare interface HttpOptions {
    /** url前缀 */
    baseUrl?: string;
    /** header配置 */
    header?: HttpRequestHeader | (() => HttpRequestHeader);
}

declare interface HttpRequestConfig {
    url?: string;
    method?: 'POST' | 'DELETE' | 'PUT' | 'GET';
    params?: Record<string, any>;
    data?: HttpRequestData;
    header?: HttpRequestHeader;
    config?: HttpRequestConfig;
}

declare type HttpRequestData = HttpRequestParams | FormData | Blob | string;

declare interface HttpRequestHeader {
    [key: string]: any;
}

declare type HttpRequestParams = Record<string, any>;

/**
 * 判断数据是否是JSON数组
 * @param data JSON字符串
 */
declare function isJsonArray(data: string): boolean;

/**
 * 判断数据是否是JSON对象
 * @param data JSON字符串
 */
declare function isJsonObject(data: string): boolean;

/** 默认消息提示 */
declare const MSG: {
    SUCCESS: string;
    FAIL: string;
};

/** 命名空间 */
declare const NAMESPACE = "qihuangai";

/**
 * 对象属性值转换为小写
 * @param obj 对象数据
 */
declare function objectValueToLowerCase<T>(obj: T): T;

declare class Plugin_2<T = any> extends EventObject<T> {
    constructor(options?: T);
    /** 插件名称 */
    static name: string;
    /** 插件集合 */
    protected plugins: Set<PluginType>;
    /** 插件使用宿主 */
    protected caller: PluginType;
    /**
     * 插件安装
     */
    protected install(obj: this): void;
    /**
     * 使用插件
     * @param plugin 插件实例
     * @returns plugin
     */
    use(plugin: PluginType): this;
    /**
     * 卸载插件
     * @param plugin 插件实例
     */
    unuse(plugin?: PluginType): void;
    /**
     * 销毁数据
     */
    destroy(): void;
}
export { Plugin_2 as Plugin }

declare type PluginType = Plugin_2 | BasePlugin;

declare interface PromiseResponseData<T> {
    data: T;
    code: number;
    message: string;
}

declare class PulseDevice extends Plugin_2<PulseDeviceOptions> {
    /**
     * 创建脉诊实例
     * @param options 选项参数
     */
    constructor(options?: PulseDeviceOptions);
    static EVENT: {
        CONNECT: string;
        START: string;
        STOP: string;
        DATA: string;
        END: string;
        REPORT: string;
    };
    static MSG: {
        SERVER_CONNECT_SUCCESS: string;
        SERVER_CONNECT_FAIL: string;
        SERVER_CONNECT_BREAK: string;
        CONNECT_SUCCESS: string;
        CONNECT_FAIL: string;
        CONNECT_BREAK: string;
        CONNECT_ERROR: string;
        INIT_SUCCESS: string;
        INIT_FAIL: string;
        COM_NOT_SELECT: string;
        COM_CHECK_FAIL: string;
        NEED_RESTART: string;
        NEED_AUTH: string;
        UPLOADING: string;
        UPLOAD_FAIL: string;
        UPLOAD_SUCCESS: string;
        CLOSE_SUCCESS: string;
        CLOSE_FAIL: string;
        START_SUCCESS: string;
        START_FAIL: string;
        STOP_SUCCESS: string;
        STOP_FAIL: string;
        START_DATA_SUCCESS: string;
        START_DATA_FAIL: string;
        STOP_DATA_SUCCESS: string;
        STOP_DATA_FAIL: string;
        GET_REPORT_SUCCESS: string;
        GET_REPORT_FAIL: string;
        GET_REPORT_TIMEOUT: string;
        SWITCH_SINGLE: string;
        SWITCH_BOTH: string;
        SWITCH_LEFT: string;
        SWITCH_RIGHT: string;
        SUPPORT_SINGLE: string;
        SUPPORT_BOTH: string;
        NOT_OPERATE: string;
        POSITION_INVALID: string;
        NETWORK_FAIL: string;
        GET_LAUNCH_PATH_FAIL: string;
        GET_SESSION_FAIL: string;
        GET_COM_FAIL: string;
        MERGE_FAIL: string;
    };
    static name: string;
    static create(options?: PulseDeviceOptions): PulseDevice;
    socket: Socket;
    promise: QueuePromise;
    position: PulseDevicePosition;
    single: boolean | PulseDevicePosition;
    waiting: {
        [x: string]: any;
    };
    port: {
        [x: string]: string;
        single: string;
    };
    /**
     * 检测是否是仅支持模式
     * @param single 是否仅支持单手模式
     */
    protected checkSupportModel(single?: boolean): Promise<never>;
    /**
     * 获取有效的位置
     * @param pos 脉诊仪位置
     */
    protected getPosition(pos?: PulseDevicePosition): PulseDevicePosition;
    /**
     * 检测测脉是否超时
     * @param pos 脉诊仪位置
     */
    protected checkTimeout(pos: PulseDevicePosition): void;
    /**
     * 检测服务是否连接
     * @param wait 是否等待服务连接后
     */
    checkServerConnect(wait?: boolean): Promise<PromiseResponseData<any>>;
    /**
     * 检测是否是单设备检测模式
     */
    checkSingleMode(): boolean;
    /**
     * 检测脉诊仪是否连接
     * @param pos 脉诊仪位置
     */
    checkConnect(pos?: PulseDevicePosition): Promise<{
        message: string;
        data: any;
        code: number;
    }>;
    /**
     * 切换脉诊仪启动模式
     * @param single false单手模式，true双手模式
     */
    switchSingleMode(single?: boolean): Promise<PromiseResponseData<any>>;
    /**
     * 切换脉诊仪左右手，仅单手模式支持
     * @param pos 脉诊仪位置
     */
    switchPosition(pos: PulseDevicePosition): Promise<PromiseResponseData<any>>;
    /**
     * 初始化鉴权
     */
    initAuth(): Promise<PromiseResponseData<any>>;
    /**
     * 连接脉诊仪
     * @param com COM口编号
     * @param pos 脉诊仪位置
     */
    connect(com: string, pos?: PulseDevicePosition): Promise<PromiseResponseData<any>>;
    /**
     * 连接左手脉诊仪，仅双手模式支持
     * @param com COM口编号
     */
    connectLeft(com: string): Promise<PromiseResponseData<any>>;
    /**
     * 连接右手脉诊仪，仅双手模式支持
     * @param com COM口编号
     */
    connectRight(com: string): Promise<PromiseResponseData<any>>;
    /**
     * 断开脉诊仪连接
     * @param pos 脉诊仪位置
     */
    disconnect(pos?: PulseDevicePosition): Promise<PromiseResponseData<any>>;
    /**
     * 断开左手脉诊仪连接，仅双手模式支持
     */
    disconnectLeft(): Promise<PromiseResponseData<any>>;
    /**
     * 断开右手脉诊仪连接，仅双手模式支持
     */
    disconnectRight(): Promise<PromiseResponseData<any>>;
    /**
     * 启动脉诊仪
     * @param uid 用户ID
     * @param pos 脉诊仪位置
     */
    start(uid: string, pos?: PulseDevicePosition): Promise<PromiseResponseData<any>>;
    /**
     * 开启左手脉诊仪，仅双手模式支持
     * @param uid 用户ID
     */
    startLeft(uid: string): Promise<PromiseResponseData<any>>;
    /**
     * 开启右手脉诊仪，仅双手模式支持
     * @param uid 用户ID
     */
    startRight(uid: string): Promise<PromiseResponseData<any>>;
    /**
     * 停止脉诊仪
     * @param pos 脉诊仪位置
     */
    stop(pos?: PulseDevicePosition): Promise<PromiseResponseData<any>>;
    /**
     * 停止左手脉诊仪，仅双手模式支持
     */
    stopLeft(): Promise<PromiseResponseData<any>>;
    /**
     * 停止右手脉诊仪，仅双手模式支持
     */
    stopRight(): Promise<PromiseResponseData<any>>;
    /**
     * 注册脉诊仪脉波流水图数据
     * @param pos 脉诊仪位置
     */
    startData(pos?: PulseDevicePosition): Promise<PromiseResponseData<any>>;
    /**
     * 注册左手脉诊仪脉波流水图数据，仅双手模式支持
     */
    startDataLeft(): Promise<PromiseResponseData<any>>;
    /**
     * 注册右手脉诊仪脉波流水图数据，仅双手模式支持
     */
    startDataRight(): Promise<PromiseResponseData<any>>;
    /**
     * 取消脉诊仪脉波流水图数据
     * @param pos 脉诊仪位置
     */
    stopData(pos?: PulseDevicePosition): Promise<PromiseResponseData<any>>;
    /**
     * 取消左手脉诊仪脉波流水图数据，仅双手模式支持
     */
    stopDataLeft(): Promise<PromiseResponseData<any>>;
    /**
     * 取消右手脉诊仪脉波流水图数据，仅双手模式支持
     */
    stopDataRight(): Promise<PromiseResponseData<any>>;
    /**
     * 获取脉诊报告
     * @param pos 脉诊仪位置
     */
    getReport(pos?: PulseDevicePosition): Promise<PromiseResponseData<{
        pos: PulseDevicePosition;
        data: any;
    }>>;
    /**
     * 获取左手脉诊报告，仅双手模式支持
     */
    getReportLeft(): Promise<PromiseResponseData<{
        pos: PulseDevicePosition;
        data: any;
    }>>;
    /**
     * 获取右手脉诊报告，仅双手模式支持
     */
    getReportRight(): Promise<PromiseResponseData<{
        pos: PulseDevicePosition;
        data: any;
    }>>;
    /**
     * 获取主机COM口列表
     * @param wait 是否等待服务连接后
     */
    getComPortList(wait?: boolean): Promise<PromiseResponseData<string[]>>;
    /**
     * 检测主机COM口是否正常连接脉诊仪设备
     * @param params 校验参数
     */
    checkComPort(com: string): Promise<PromiseResponseData<{
        deviceId: string;
    }>>;
    /**
     * 监听脉诊仪结束事件，若双手脉诊仪则同时结束后执行
     */
    on(name: 'end', callback: PulseEndEventCallback): void;
    /**
     * 监听脉诊仪波异常事件
     */
    on(name: 'error', callback: PulseErrorEventCallback): void;
    /**
     * 监听服务启动关闭事件
     */
    on(name: 'server', callback: PulseServerEventCallback): void;
    /**
     * 监听脉诊仪事件
     */
    on(name: 'data' | 'report' | 'start' | 'stop' | 'start-data' | 'stop-data', callback: PulseEventCallback): void;
    /**
     * 销毁实例相关数据
     */
    destroy(): void;
}

declare interface PulseDeviceOptions {
    /** socket连接地址，默认ws://127.0.0.1:5885 */
    serverUrl?: string;
    /** 单双手模式，默认单手模式左手 */
    single?: boolean | PulseDevicePosition;
    /** 心跳时间，单位毫秒，默认30000 */
    heartbeat?: number;
    /** 重连时间，单位毫秒，默认5000 */
    timeout?: number;
    /** 测脉等待时间，单位毫秒，默认115000 */
    waittime?: number;
}

declare type PulseDevicePosition = 'left' | 'right';

declare type PulseEndData = {
    left?: {
        data: string;
        message?: string;
    };
    right?: {
        data: string;
        message?: string;
    };
};

declare type PulseEndEventCallback = (data: PulseEndData) => void;

declare class PulseEngine extends Plugin_2<PulseEngineOptions> {
    constructor(options?: PulseEngineOptions);
    static name: string;
    static create(options?: PulseEngineOptions): PulseEngine;
    device: PulseDevice;
    store: Store<StoreData_2> & StoreData_2;
    private dataCallback;
    /**
     * 启动设备
     */
    start({ params, data, complete, success, fail, }?: {
        /** 参数 */
        params?: {
            uid: string;
        };
        /** 接收脉诊数据回调 */
        data?: PulseEventCallback;
        /** 脉诊成功并返回报告回调 */
        success?: (data: PromiseResponseData<{
            left?: string;
            right?: string;
        }>) => void;
        /** 脉诊失败回调 */
        fail?: (data: PromiseResponseData<any>) => void;
        /** 脉诊结束回调 */
        complete?: PulseEndEventCallback;
    }): Promise<PromiseResponseData<any>>;
    /**
     * 停止设备
     */
    stop(): Promise<PromiseResponseData<any>>;
    /**
     * 停止发送数据
     */
    stopData(): Promise<PromiseResponseData<any>>;
    /**
     * 获取设备COM口列表
     */
    getComPortList(): Promise<PromiseResponseData<{
        value: string;
        label: string;
    }[]>>;
    /**
     * 销毁实例
     */
    destroy(): void;
}

declare interface PulseEngineOptions extends PulseDeviceOptions {
    /** Store选项 */
    store?: StoreOptions;
    /** 是否需要初始化授权 */
    init?: boolean;
}

declare type PulseErrorEventCallback = (event: PromiseResponseData<any>) => void;

declare type PulseEventCallback = (data: {
    pos: PulseDevicePosition;
    data: string;
}) => void;

declare type PulseServerEventCallback = (event: PromiseResponseData<any>) => void;

declare namespace _qihuangai_utils {
    export {
        BaseObject,
        BasePlugin,
        CloseSocketOptions,
        Debounce,
        EventEmitter,
        EventEmitterCallback,
        EventObject,
        Http,
        HttpOptions,
        HttpRequestConfig,
        HttpRequestData,
        HttpRequestHeader,
        HttpRequestParams,
        MSG,
        NAMESPACE,
        Plugin_2 as Plugin,
        PluginType,
        PromiseResponseData,
        QueuePromise,
        STATUS_CODE,
        SendSocketMessageOptions,
        Socket,
        SocketCloseEventCallback,
        SocketHeartbeat,
        SocketInstance,
        SocketMessageEventCallback,
        SocketOptions,
        Store,
        StoreOptions,
        Throttle,
        createFailResponse,
        createSuccessResponse,
        firstLetterToUpperCase,
        isJsonArray,
        isJsonObject,
        objectValueToLowerCase
    }
}

declare class QueuePromise extends EventEmitter {
    constructor();
    private promise;
    /**
     * 添加promise
     * @param name 键名
     */
    push(name: string, resolve: any, reject: any): void;
    /**
     * 执行resolve
     * @param name 键名
     */
    resolve(name: string | string[], data: any): void;
    /**
     * 执行reject
     * @param name 键名
     */
    reject(name: string | string[], err: any): void;
    /**
     * 获取promise数量
     * @param name 键名
     */
    size(name: string): {
        reject: number;
        resolve: number;
    };
    /**
     * 清空promise
     * @param name 键名
     */
    clear(name?: string): void;
    /**
     * 监听事件
     */
    on(name: 'resolve' | 'reject', callback: EventEmitterCallback): void;
    /**
     * 销毁数据
     */
    destroy(): void;
}

declare interface RequestCheckTongueFaceParams {
    /** 舌头照片 */
    tongueImg?: string;
    /** 舌下照片 */
    underTongueImg?: string;
    /** 面部照片 */
    faceImg?: string;
}

declare interface RequestReportAnalysisParams extends RequestCheckTongueFaceParams {
    /** 检测编码 */
    barCode?: string;
    /** 脉诊数据 */
    pulseData?: string;
}

declare type ResponseData = {
    code?: number;
    data?: any;
    message?: string;
};

declare interface SendSocketMessageOptions {
    /** 需要发送的内容 */
    data: string | ArrayBuffer;
}

declare class Socket extends EventObject<SocketOptions> {
    /**
     * 创建WebSocket连接实例
     * @param options 选项参数
     */
    constructor(options?: SocketOptions);
    static create(options: SocketOptions): Socket;
    /** socket实例 */
    private socket;
    /** socket实例是否连接 */
    private connected;
    /** 心跳选项 */
    private heartbeat;
    /** 重新连接定时器 */
    private reconnectTimer;
    /** 心跳定时器 */
    private heartbeatTimer;
    /**
     * 重新建立WebSocket连接
     */
    private reconnect;
    /**
     * 打开连接事件回调
     */
    private connectCallback;
    /**
     * 关闭连接事件回调
     */
    private closeCallback;
    /**
     * 连接错误事件回调
     */
    private errorCallback;
    /**
     * 接收消息事件回调
     */
    private messageCallback;
    /**
     * 建立WebSocket连接
     */
    connect(): void;
    /**
     * 发送WebSocket消息
     * @param options 发送消息选项
     */
    sendMessage(options: SendSocketMessageOptions): void;
    /**
     * 关闭WebSocket连接
     * @param options 关闭连接选项
     */
    closeConnect(options?: CloseSocketOptions): void;
    /**
     * 检测WebSocket是否连接
     */
    checkConnect(): boolean;
    /**
     * 开始发送WebSocket心跳，用以保持连接
     * @param auto 是否自动发送心跳
     */
    startHeartbeat(auto?: boolean): void;
    /**
     * 监听WebSocket连接事件
     */
    on(name: 'connect', callback: EventEmitterCallback): void;
    /**
     * 监听WebSocket连接关闭事件
     */
    on(name: 'close', callback: SocketCloseEventCallback): void;
    /**
     * 监听WebSocket连接错误事件
     */
    on(name: 'error', callback: EventEmitterCallback): void;
    /**
     * 监听WebSocket消息接收事件
     */
    on(name: 'message', callback: SocketMessageEventCallback): void;
    /**
     * 监听WebSocket自定义事件
     */
    on(name: string, callback: EventEmitterCallback): void;
    /**
     * 销毁实例相关数据
     */
    destroy(): void;
}

declare type SocketCloseEventCallback = (event: CloseEvent) => void;

declare interface SocketHeartbeat {
    /** 心跳间隔时间，单位毫秒 */
    interval?: number;
    /** 发送心跳数据 */
    data?: string;
}

declare interface SocketInstance {
    send(options: SendSocketMessageOptions): void;
    close(options?: CloseSocketOptions): void;
}

declare type SocketMessageEventCallback = (event: MessageEvent) => void;

declare interface SocketOptions {
    /** 服务器接口地址 */
    url: string;
    /** 发送WebSocket心跳配置 */
    heartbeat?: SocketHeartbeat;
    /** 连接失败再次尝试连接时间间隔，单位毫秒 */
    timeout?: number;
}

/** 默认状态码 */
declare const STATUS_CODE: {
    SUCCESS: number;
    FAIL: number;
};

declare class Store<T> {
    constructor(options?: StoreOptions<T>);
    protected options: StoreOptions;
    static create<T>(options: StoreOptions<T>): Store<T> & typeof options.data;
    protected getKey(name: keyof T): string;
    /**
     * 获取存储值
     * @param name data键名
     */
    get<R = any>(name: keyof T): R;
    /**
     * 设置存储值
     * @param name data键名
     * @param value 数据值
     */
    set(name: keyof T, value: any): void;
    /**
     * 移除存储值
     * @param name data键名
     */
    remove(name: keyof T): void;
    /**
     * 清理存储值
     */
    clear(): void;
}

declare interface StoreData {
    /** 舌面 */
    front: string;
    /** 舌底 */
    left: string;
    /** 右脸 */
    right: string;
}

declare interface StoreData_2 {
    /** 左手报告 */
    left: string;
    /** 右手报告 */
    right: string;
}

declare interface StoreData_3 {
    /** 舌面 */
    upper: string;
    /** 舌底 */
    under: string;
}

declare interface StoreOptions<T = any> {
    /** 持久化存储健前缀 */
    prefix?: string;
    /** 存储数据 */
    data?: T;
    /** 是否开启持久化存储 */
    local?: boolean;
}

declare class Throttle {
    private executing;
    /**
     * 执行节流，在一定时间内，只能触发一次
     * @param func 要执行的回调函数
     * @param wait 延时的时间
     * @param immediate 是否立即执行
     */
    exec(func: Function, wait?: number, immediate?: boolean): void;
}

declare class TongueEngine extends Plugin_2<TongueEngineOptions> {
    constructor(options?: TongueEngineOptions);
    static name: string;
    static create(options?: TongueEngineOptions): TongueEngine;
    camera: CameraEngine;
    /** 缓存数据 */
    store: Store<StoreData_3> & StoreData_3;
    /**
     * 开始拍照
     * @param params 参数
     */
    start(params?: {
        pos?: TonguePosition;
    }): Promise<_qihuangai_utils.PromiseResponseData<string>>;
    destroy(): void;
}

declare interface TongueEngineOptions extends CameraEngineOptions {
    /** Store选项 */
    store?: StoreOptions;
}

declare type TonguePosition = 'upper' | 'under';

export declare const version = "0.4.19";

export { }
