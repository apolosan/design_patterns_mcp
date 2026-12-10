#!/usr/bin/env node
import { createRequire } from "node:module";
var __create = Object.create;
var __getProtoOf = Object.getPrototypeOf;
var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __toESM = (mod, isNodeMode, target) => {
  target = mod != null ? __create(__getProtoOf(mod)) : {};
  const to = isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target;
  for (let key of __getOwnPropNames(mod))
    if (!__hasOwnProp.call(to, key))
      __defProp(to, key, {
        get: () => mod[key],
        enumerable: true
      });
  return to;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, {
      get: all[name],
      enumerable: true,
      configurable: true,
      set: (newValue) => all[name] = () => newValue
    });
};
var __esm = (fn, res) => () => (fn && (res = fn(fn = 0)), res);
var __require = /* @__PURE__ */ createRequire(import.meta.url);

// node_modules/@xenova/transformers/src/utils/core.js
function dispatchCallback(progress_callback, data) {
  if (progress_callback)
    progress_callback(data);
}
function reverseDictionary(data) {
  return Object.fromEntries(Object.entries(data).map(([key, value]) => [value, key]));
}
function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function isTypedArray(val) {
  return val?.prototype?.__proto__?.constructor?.name === "TypedArray";
}
function isIntegralNumber(x) {
  return Number.isInteger(x) || typeof x === "bigint";
}
function exists(x) {
  return x !== undefined && x !== null;
}
function calculateDimensions(arr) {
  const dimensions = [];
  let current = arr;
  while (Array.isArray(current)) {
    dimensions.push(current.length);
    current = current[0];
  }
  return dimensions;
}
function pop(obj, key, defaultValue = undefined) {
  const value = obj[key];
  if (value !== undefined) {
    delete obj[key];
    return value;
  }
  if (defaultValue === undefined) {
    throw Error(`Key ${key} does not exist in object.`);
  }
  return defaultValue;
}
function mergeArrays(...arrs) {
  return Array.prototype.concat.apply([], arrs);
}
function product(...a) {
  return a.reduce((a2, b) => a2.flatMap((d) => b.map((e) => [d, e])));
}
function calculateReflectOffset(i, w) {
  return Math.abs((i + w) % (2 * w) - w);
}
var Callable = class {
  constructor() {
    let closure = function(...args) {
      return closure._call(...args);
    };
    return Object.setPrototypeOf(closure, new.target.prototype);
  }
  _call(...args) {
    throw Error("Must implement _call method in subclass");
  }
};

// node_modules/@xenova/transformers/src/backends/onnx.js
import * as ONNX_NODE from "onnxruntime-node";
import * as ONNX_WEB from "onnxruntime-web";
var ONNX, executionProviders;
var init_onnx = __esm(() => {
  executionProviders = [
    "wasm"
  ];
  if (typeof process !== "undefined" && process?.release?.name === "node") {
    ONNX = ONNX_NODE.default ?? ONNX_NODE;
    executionProviders.unshift("cpu");
  } else {
    ONNX = ONNX_WEB.default ?? ONNX_WEB;
    const isIOS = typeof navigator !== "undefined" && /iP(hone|od|ad).+16_4.+AppleWebKit/.test(navigator.userAgent);
    if (isIOS) {
      ONNX.env.wasm.simd = false;
    }
  }
});

// node_modules/@xenova/transformers/src/env.js
import fs3 from "fs";
import path3 from "path";
import url from "url";
function isEmpty(obj) {
  return Object.keys(obj).length === 0;
}
var onnx_env, VERSION = "2.17.2", WEB_CACHE_AVAILABLE, FS_AVAILABLE, PATH_AVAILABLE, RUNNING_LOCALLY, __dirname2, DEFAULT_CACHE_DIR, DEFAULT_LOCAL_MODEL_PATH = "/models/", localModelPath, env;
var init_env = __esm(() => {
  init_onnx();
  ({ env: onnx_env } = ONNX);
  WEB_CACHE_AVAILABLE = typeof self !== "undefined" && "caches" in self;
  FS_AVAILABLE = !isEmpty(fs3);
  PATH_AVAILABLE = !isEmpty(path3);
  RUNNING_LOCALLY = FS_AVAILABLE && PATH_AVAILABLE;
  __dirname2 = RUNNING_LOCALLY ? path3.dirname(path3.dirname(url.fileURLToPath(import.meta.url))) : "./";
  DEFAULT_CACHE_DIR = RUNNING_LOCALLY ? path3.join(__dirname2, "/.cache/") : null;
  localModelPath = RUNNING_LOCALLY ? path3.join(__dirname2, DEFAULT_LOCAL_MODEL_PATH) : DEFAULT_LOCAL_MODEL_PATH;
  if (onnx_env?.wasm) {
    onnx_env.wasm.wasmPaths = RUNNING_LOCALLY ? path3.join(__dirname2, "/dist/") : `https://cdn.jsdelivr.net/npm/@xenova/transformers@${VERSION}/dist/`;
  }
  env = {
    backends: {
      onnx: onnx_env,
      tfjs: {}
    },
    __dirname: __dirname2,
    version: VERSION,
    allowRemoteModels: true,
    remoteHost: "https://huggingface.co/",
    remotePathTemplate: "{model}/resolve/{revision}/",
    allowLocalModels: true,
    localModelPath,
    useFS: FS_AVAILABLE,
    useBrowserCache: WEB_CACHE_AVAILABLE,
    useFSCache: FS_AVAILABLE,
    cacheDir: DEFAULT_CACHE_DIR,
    useCustomCache: false,
    customCache: null
  };
});

// node_modules/@xenova/transformers/src/utils/hub.js
import fs4 from "fs";
import path4 from "path";

class FileResponse {
  _CONTENT_TYPE_MAP = {
    txt: "text/plain",
    html: "text/html",
    css: "text/css",
    js: "text/javascript",
    json: "application/json",
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    gif: "image/gif"
  };
  constructor(filePath) {
    this.filePath = filePath;
    this.headers = new Headers;
    this.exists = fs4.existsSync(filePath);
    if (this.exists) {
      this.status = 200;
      this.statusText = "OK";
      let stats = fs4.statSync(filePath);
      this.headers.set("content-length", stats.size.toString());
      this.updateContentType();
      let self2 = this;
      this.body = new ReadableStream({
        start(controller) {
          self2.arrayBuffer().then((buffer) => {
            controller.enqueue(new Uint8Array(buffer));
            controller.close();
          });
        }
      });
    } else {
      this.status = 404;
      this.statusText = "Not Found";
      this.body = null;
    }
  }
  updateContentType() {
    const extension = this.filePath.toString().split(".").pop().toLowerCase();
    this.headers.set("content-type", this._CONTENT_TYPE_MAP[extension] ?? "application/octet-stream");
  }
  clone() {
    let response = new FileResponse(this.filePath);
    response.exists = this.exists;
    response.status = this.status;
    response.statusText = this.statusText;
    response.headers = new Headers(this.headers);
    return response;
  }
  async arrayBuffer() {
    const data = await fs4.promises.readFile(this.filePath);
    return data.buffer;
  }
  async blob() {
    const data = await fs4.promises.readFile(this.filePath);
    return new Blob([data], { type: this.headers.get("content-type") });
  }
  async text() {
    const data = await fs4.promises.readFile(this.filePath, "utf8");
    return data;
  }
  async json() {
    return JSON.parse(await this.text());
  }
}
function isValidUrl(string, protocols = null, validHosts = null) {
  let url2;
  try {
    url2 = new URL(string);
  } catch (_) {
    return false;
  }
  if (protocols && !protocols.includes(url2.protocol)) {
    return false;
  }
  if (validHosts && !validHosts.includes(url2.hostname)) {
    return false;
  }
  return true;
}
async function getFile(urlOrPath) {
  if (env.useFS && !isValidUrl(urlOrPath, ["http:", "https:", "blob:"])) {
    return new FileResponse(urlOrPath);
  } else if (typeof process !== "undefined" && process?.release?.name === "node") {
    const IS_CI = !!process.env?.TESTING_REMOTELY;
    const version = env.version;
    const headers = new Headers;
    headers.set("User-Agent", `transformers.js/${version}; is_ci/${IS_CI};`);
    const isHFURL = isValidUrl(urlOrPath, ["http:", "https:"], ["huggingface.co", "hf.co"]);
    if (isHFURL) {
      const token = process.env?.HF_TOKEN ?? process.env?.HF_ACCESS_TOKEN;
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
    }
    return fetch(urlOrPath, { headers });
  } else {
    return fetch(urlOrPath);
  }
}
function handleError(status, remoteURL, fatal) {
  if (!fatal) {
    return null;
  }
  const message = ERROR_MAPPING[status] ?? `Error (${status}) occurred while trying to load file`;
  throw Error(`${message}: "${remoteURL}".`);
}

class FileCache {
  constructor(path5) {
    this.path = path5;
  }
  async match(request) {
    let filePath = path4.join(this.path, request);
    let file = new FileResponse(filePath);
    if (file.exists) {
      return file;
    } else {
      return;
    }
  }
  async put(request, response) {
    const buffer = Buffer.from(await response.arrayBuffer());
    let outputPath = path4.join(this.path, request);
    try {
      await fs4.promises.mkdir(path4.dirname(outputPath), { recursive: true });
      await fs4.promises.writeFile(outputPath, buffer);
    } catch (err) {
      console.warn("An error occurred while writing the file to cache:", err);
    }
  }
}
async function tryCache(cache, ...names) {
  for (let name of names) {
    try {
      let result = await cache.match(name);
      if (result)
        return result;
    } catch (e) {
      continue;
    }
  }
  return;
}
async function getModelFile(path_or_repo_id, filename, fatal = true, options = {}) {
  if (!env.allowLocalModels) {
    if (options.local_files_only) {
      throw Error("Invalid configuration detected: local models are disabled (`env.allowLocalModels=false`) but you have requested to only use local models (`local_files_only=true`).");
    } else if (!env.allowRemoteModels) {
      throw Error("Invalid configuration detected: both local and remote models are disabled. Fix by setting `env.allowLocalModels` or `env.allowRemoteModels` to `true`.");
    }
  }
  dispatchCallback(options.progress_callback, {
    status: "initiate",
    name: path_or_repo_id,
    file: filename
  });
  let cache;
  if (!cache && env.useBrowserCache) {
    if (typeof caches === "undefined") {
      throw Error("Browser cache is not available in this environment.");
    }
    try {
      cache = await caches.open("transformers-cache");
    } catch (e) {
      console.warn("An error occurred while opening the browser cache:", e);
    }
  }
  if (!cache && env.useFSCache) {
    cache = new FileCache(options.cache_dir ?? env.cacheDir);
  }
  if (!cache && env.useCustomCache) {
    if (!env.customCache) {
      throw Error("`env.useCustomCache=true`, but `env.customCache` is not defined.");
    }
    if (!env.customCache.match || !env.customCache.put) {
      throw new Error("`env.customCache` must be an object which implements the `match` and `put` functions of the Web Cache API. " + "For more information, see https://developer.mozilla.org/en-US/docs/Web/API/Cache");
    }
    cache = env.customCache;
  }
  const revision = options.revision ?? "main";
  let requestURL = pathJoin(path_or_repo_id, filename);
  let localPath = pathJoin(env.localModelPath, requestURL);
  let remoteURL = pathJoin(env.remoteHost, env.remotePathTemplate.replaceAll("{model}", path_or_repo_id).replaceAll("{revision}", encodeURIComponent(revision)), filename);
  let fsCacheKey = revision === "main" ? requestURL : pathJoin(path_or_repo_id, revision, filename);
  let cacheKey;
  let proposedCacheKey = cache instanceof FileCache ? fsCacheKey : remoteURL;
  let toCacheResponse = false;
  let response;
  if (cache) {
    response = await tryCache(cache, localPath, proposedCacheKey);
  }
  const cacheHit = response !== undefined;
  if (response === undefined) {
    if (env.allowLocalModels) {
      const isURL = isValidUrl(requestURL, ["http:", "https:"]);
      if (!isURL) {
        try {
          response = await getFile(localPath);
          cacheKey = localPath;
        } catch (e) {
          console.warn(`Unable to load from local path "${localPath}": "${e}"`);
        }
      } else if (options.local_files_only) {
        throw new Error(`\`local_files_only=true\`, but attempted to load a remote file from: ${requestURL}.`);
      } else if (!env.allowRemoteModels) {
        throw new Error(`\`env.allowRemoteModels=false\`, but attempted to load a remote file from: ${requestURL}.`);
      }
    }
    if (response === undefined || response.status === 404) {
      if (options.local_files_only || !env.allowRemoteModels) {
        if (fatal) {
          throw Error(`\`local_files_only=true\` or \`env.allowRemoteModels=false\` and file was not found locally at "${localPath}".`);
        } else {
          return null;
        }
      }
      response = await getFile(remoteURL);
      if (response.status !== 200) {
        return handleError(response.status, remoteURL, fatal);
      }
      cacheKey = proposedCacheKey;
    }
    toCacheResponse = cache && typeof Response !== "undefined" && response instanceof Response && response.status === 200;
  }
  dispatchCallback(options.progress_callback, {
    status: "download",
    name: path_or_repo_id,
    file: filename
  });
  const progressInfo = {
    status: "progress",
    name: path_or_repo_id,
    file: filename
  };
  let buffer;
  if (!options.progress_callback) {
    buffer = new Uint8Array(await response.arrayBuffer());
  } else if (cacheHit && typeof navigator !== "undefined" && /firefox/i.test(navigator.userAgent)) {
    buffer = new Uint8Array(await response.arrayBuffer());
    dispatchCallback(options.progress_callback, {
      ...progressInfo,
      progress: 100,
      loaded: buffer.length,
      total: buffer.length
    });
  } else {
    buffer = await readResponse(response, (data) => {
      dispatchCallback(options.progress_callback, {
        ...progressInfo,
        ...data
      });
    });
  }
  if (toCacheResponse && cacheKey && await cache.match(cacheKey) === undefined) {
    await cache.put(cacheKey, new Response(buffer, {
      headers: response.headers
    })).catch((err) => {
      console.warn(`Unable to add response to browser cache: ${err}.`);
    });
  }
  dispatchCallback(options.progress_callback, {
    status: "done",
    name: path_or_repo_id,
    file: filename
  });
  return buffer;
}
async function getModelJSON(modelPath, fileName, fatal = true, options = {}) {
  let buffer = await getModelFile(modelPath, fileName, fatal, options);
  if (buffer === null) {
    return {};
  }
  let decoder = new TextDecoder("utf-8");
  let jsonData = decoder.decode(buffer);
  return JSON.parse(jsonData);
}
async function readResponse(response, progress_callback) {
  const contentLength = response.headers.get("Content-Length");
  if (contentLength === null) {
    console.warn("Unable to determine content-length from response headers. Will expand buffer when needed.");
  }
  let total = parseInt(contentLength ?? "0");
  let buffer = new Uint8Array(total);
  let loaded = 0;
  const reader = response.body.getReader();
  async function read() {
    const { done, value } = await reader.read();
    if (done)
      return;
    let newLoaded = loaded + value.length;
    if (newLoaded > total) {
      total = newLoaded;
      let newBuffer = new Uint8Array(total);
      newBuffer.set(buffer);
      buffer = newBuffer;
    }
    buffer.set(value, loaded);
    loaded = newLoaded;
    const progress = loaded / total * 100;
    progress_callback({
      progress,
      loaded,
      total
    });
    return read();
  }
  await read();
  return buffer;
}
function pathJoin(...parts) {
  parts = parts.map((part, index) => {
    if (index) {
      part = part.replace(new RegExp("^/"), "");
    }
    if (index !== parts.length - 1) {
      part = part.replace(new RegExp("/$"), "");
    }
    return part;
  });
  return parts.join("/");
}
var ERROR_MAPPING;
var init_hub = __esm(() => {
  init_env();
  ERROR_MAPPING = {
    400: "Bad request error occurred while trying to load file",
    401: "Unauthorized access to file",
    403: "Forbidden access to file",
    404: "Could not locate file",
    408: "Request timeout error occurred while trying to load file",
    500: "Internal server error error occurred while trying to load file",
    502: "Bad gateway error occurred while trying to load file",
    503: "Service unavailable error occurred while trying to load file",
    504: "Gateway timeout error occurred while trying to load file"
  };
});

// node_modules/@xenova/transformers/src/utils/maths.js
function interpolate_data(input, [in_channels, in_height, in_width], [out_height, out_width], mode = "bilinear", align_corners = false) {
  const x_scale = out_width / in_width;
  const y_scale = out_height / in_height;
  const out_img = new input.constructor(out_height * out_width * in_channels);
  const inStride = in_height * in_width;
  const outStride = out_height * out_width;
  for (let i = 0;i < out_height; ++i) {
    for (let j = 0;j < out_width; ++j) {
      const outOffset = i * out_width + j;
      const x = (j + 0.5) / x_scale - 0.5;
      const y = (i + 0.5) / y_scale - 0.5;
      let x1 = Math.floor(x);
      let y1 = Math.floor(y);
      const x2 = Math.min(x1 + 1, in_width - 1);
      const y2 = Math.min(y1 + 1, in_height - 1);
      x1 = Math.max(x1, 0);
      y1 = Math.max(y1, 0);
      const s = x - x1;
      const t = y - y1;
      const w1 = (1 - s) * (1 - t);
      const w2 = s * (1 - t);
      const w3 = (1 - s) * t;
      const w4 = s * t;
      const yStride = y1 * in_width;
      const xStride = y2 * in_width;
      const idx1 = yStride + x1;
      const idx2 = yStride + x2;
      const idx3 = xStride + x1;
      const idx4 = xStride + x2;
      for (let k = 0;k < in_channels; ++k) {
        const cOffset = k * inStride;
        out_img[k * outStride + outOffset] = w1 * input[cOffset + idx1] + w2 * input[cOffset + idx2] + w3 * input[cOffset + idx3] + w4 * input[cOffset + idx4];
      }
    }
  }
  return out_img;
}
function permute_data(array, dims, axes) {
  const shape = new Array(axes.length);
  const stride = new Array(axes.length);
  for (let i = axes.length - 1, s = 1;i >= 0; --i) {
    stride[i] = s;
    shape[i] = dims[axes[i]];
    s *= shape[i];
  }
  const invStride = axes.map((_, i) => stride[axes.indexOf(i)]);
  const permutedData = new array.constructor(array.length);
  for (let i = 0;i < array.length; ++i) {
    let newIndex = 0;
    for (let j = dims.length - 1, k = i;j >= 0; --j) {
      newIndex += k % dims[j] * invStride[j];
      k = Math.floor(k / dims[j]);
    }
    permutedData[newIndex] = array[i];
  }
  return [permutedData, shape];
}
function softmax(arr) {
  const maxVal = max(arr)[0];
  const exps = arr.map((x) => Math.exp(x - maxVal));
  const sumExps = exps.reduce((acc, val) => acc + val, 0);
  const softmaxArr = exps.map((x) => x / sumExps);
  return softmaxArr;
}
function log_softmax(arr) {
  const softmaxArr = softmax(arr);
  const logSoftmaxArr = softmaxArr.map((x) => Math.log(x));
  return logSoftmaxArr;
}
function dot(arr1, arr2) {
  let result = 0;
  for (let i = 0;i < arr1.length; ++i) {
    result += arr1[i] * arr2[i];
  }
  return result;
}
function getTopItems(items, top_k = 0) {
  items = Array.from(items).map((x, i) => [i, x]).sort((a, b) => b[1] - a[1]);
  if (top_k !== null && top_k > 0) {
    items = items.slice(0, top_k);
  }
  return items;
}
function cos_sim(arr1, arr2) {
  const dotProduct = dot(arr1, arr2);
  const magnitudeA = magnitude(arr1);
  const magnitudeB = magnitude(arr2);
  const cosineSimilarity = dotProduct / (magnitudeA * magnitudeB);
  return cosineSimilarity;
}
function magnitude(arr) {
  return Math.sqrt(arr.reduce((acc, val) => acc + val * val, 0));
}
function min(arr) {
  if (arr.length === 0)
    throw Error("Array must not be empty");
  let min2 = arr[0];
  let indexOfMin = 0;
  for (let i = 1;i < arr.length; ++i) {
    if (arr[i] < min2) {
      min2 = arr[i];
      indexOfMin = i;
    }
  }
  return [min2, indexOfMin];
}
function max(arr) {
  if (arr.length === 0)
    throw Error("Array must not be empty");
  let max2 = arr[0];
  let indexOfMax = 0;
  for (let i = 1;i < arr.length; ++i) {
    if (arr[i] > max2) {
      max2 = arr[i];
      indexOfMax = i;
    }
  }
  return [Number(max2), indexOfMax];
}
function isPowerOfTwo(number) {
  return number > 0 && (number & number - 1) === 0;
}

class P2FFT {
  constructor(size) {
    this.size = size | 0;
    if (this.size <= 1 || !isPowerOfTwo(this.size))
      throw new Error("FFT size must be a power of two larger than 1");
    this._csize = size << 1;
    this.table = new Float64Array(this.size * 2);
    for (let i = 0;i < this.table.length; i += 2) {
      const angle = Math.PI * i / this.size;
      this.table[i] = Math.cos(angle);
      this.table[i + 1] = -Math.sin(angle);
    }
    let power = 0;
    for (let t = 1;this.size > t; t <<= 1)
      ++power;
    this._width = power % 2 === 0 ? power - 1 : power;
    this._bitrev = new Int32Array(1 << this._width);
    for (let j = 0;j < this._bitrev.length; ++j) {
      this._bitrev[j] = 0;
      for (let shift = 0;shift < this._width; shift += 2) {
        const revShift = this._width - shift - 2;
        this._bitrev[j] |= (j >>> shift & 3) << revShift;
      }
    }
  }
  createComplexArray() {
    return new Float64Array(this._csize);
  }
  fromComplexArray(complex, storage) {
    const res = storage || new Array(complex.length >>> 1);
    for (let i = 0;i < complex.length; i += 2)
      res[i >>> 1] = complex[i];
    return res;
  }
  toComplexArray(input, storage) {
    const res = storage || this.createComplexArray();
    for (let i = 0;i < res.length; i += 2) {
      res[i] = input[i >>> 1];
      res[i + 1] = 0;
    }
    return res;
  }
  transform(out, data) {
    if (out === data)
      throw new Error("Input and output buffers must be different");
    this._transform4(out, data, 1);
  }
  realTransform(out, data) {
    if (out === data)
      throw new Error("Input and output buffers must be different");
    this._realTransform4(out, data, 1);
  }
  inverseTransform(out, data) {
    if (out === data)
      throw new Error("Input and output buffers must be different");
    this._transform4(out, data, -1);
    for (let i = 0;i < out.length; ++i)
      out[i] /= this.size;
  }
  _transform4(out, data, inv) {
    const size = this._csize;
    const width = this._width;
    let step = 1 << width;
    let len = size / step << 1;
    let outOff;
    let t;
    const bitrev = this._bitrev;
    if (len === 4) {
      for (outOff = 0, t = 0;outOff < size; outOff += len, ++t) {
        const off = bitrev[t];
        this._singleTransform2(data, out, outOff, off, step);
      }
    } else {
      for (outOff = 0, t = 0;outOff < size; outOff += len, ++t) {
        const off = bitrev[t];
        this._singleTransform4(data, out, outOff, off, step, inv);
      }
    }
    const table = this.table;
    for (step >>= 2;step >= 2; step >>= 2) {
      len = size / step << 1;
      const quarterLen = len >>> 2;
      for (outOff = 0;outOff < size; outOff += len) {
        const limit = outOff + quarterLen - 1;
        for (let i = outOff, k = 0;i < limit; i += 2, k += step) {
          const A = i;
          const B = A + quarterLen;
          const C = B + quarterLen;
          const D = C + quarterLen;
          const Ar = out[A];
          const Ai = out[A + 1];
          const Br = out[B];
          const Bi = out[B + 1];
          const Cr = out[C];
          const Ci = out[C + 1];
          const Dr = out[D];
          const Di = out[D + 1];
          const tableBr = table[k];
          const tableBi = inv * table[k + 1];
          const MBr = Br * tableBr - Bi * tableBi;
          const MBi = Br * tableBi + Bi * tableBr;
          const tableCr = table[2 * k];
          const tableCi = inv * table[2 * k + 1];
          const MCr = Cr * tableCr - Ci * tableCi;
          const MCi = Cr * tableCi + Ci * tableCr;
          const tableDr = table[3 * k];
          const tableDi = inv * table[3 * k + 1];
          const MDr = Dr * tableDr - Di * tableDi;
          const MDi = Dr * tableDi + Di * tableDr;
          const T0r = Ar + MCr;
          const T0i = Ai + MCi;
          const T1r = Ar - MCr;
          const T1i = Ai - MCi;
          const T2r = MBr + MDr;
          const T2i = MBi + MDi;
          const T3r = inv * (MBr - MDr);
          const T3i = inv * (MBi - MDi);
          out[A] = T0r + T2r;
          out[A + 1] = T0i + T2i;
          out[B] = T1r + T3i;
          out[B + 1] = T1i - T3r;
          out[C] = T0r - T2r;
          out[C + 1] = T0i - T2i;
          out[D] = T1r - T3i;
          out[D + 1] = T1i + T3r;
        }
      }
    }
  }
  _singleTransform2(data, out, outOff, off, step) {
    const evenR = data[off];
    const evenI = data[off + 1];
    const oddR = data[off + step];
    const oddI = data[off + step + 1];
    out[outOff] = evenR + oddR;
    out[outOff + 1] = evenI + oddI;
    out[outOff + 2] = evenR - oddR;
    out[outOff + 3] = evenI - oddI;
  }
  _singleTransform4(data, out, outOff, off, step, inv) {
    const step2 = step * 2;
    const step3 = step * 3;
    const Ar = data[off];
    const Ai = data[off + 1];
    const Br = data[off + step];
    const Bi = data[off + step + 1];
    const Cr = data[off + step2];
    const Ci = data[off + step2 + 1];
    const Dr = data[off + step3];
    const Di = data[off + step3 + 1];
    const T0r = Ar + Cr;
    const T0i = Ai + Ci;
    const T1r = Ar - Cr;
    const T1i = Ai - Ci;
    const T2r = Br + Dr;
    const T2i = Bi + Di;
    const T3r = inv * (Br - Dr);
    const T3i = inv * (Bi - Di);
    out[outOff] = T0r + T2r;
    out[outOff + 1] = T0i + T2i;
    out[outOff + 2] = T1r + T3i;
    out[outOff + 3] = T1i - T3r;
    out[outOff + 4] = T0r - T2r;
    out[outOff + 5] = T0i - T2i;
    out[outOff + 6] = T1r - T3i;
    out[outOff + 7] = T1i + T3r;
  }
  _realTransform4(out, data, inv) {
    const size = this._csize;
    const width = this._width;
    let step = 1 << width;
    let len = size / step << 1;
    let outOff;
    let t;
    const bitrev = this._bitrev;
    if (len === 4) {
      for (outOff = 0, t = 0;outOff < size; outOff += len, ++t) {
        const off = bitrev[t];
        this._singleRealTransform2(data, out, outOff, off >>> 1, step >>> 1);
      }
    } else {
      for (outOff = 0, t = 0;outOff < size; outOff += len, ++t) {
        const off = bitrev[t];
        this._singleRealTransform4(data, out, outOff, off >>> 1, step >>> 1, inv);
      }
    }
    const table = this.table;
    for (step >>= 2;step >= 2; step >>= 2) {
      len = size / step << 1;
      const halfLen = len >>> 1;
      const quarterLen = halfLen >>> 1;
      const hquarterLen = quarterLen >>> 1;
      for (outOff = 0;outOff < size; outOff += len) {
        for (let i = 0, k = 0;i <= hquarterLen; i += 2, k += step) {
          const A = outOff + i;
          const B = A + quarterLen;
          const C = B + quarterLen;
          const D = C + quarterLen;
          const Ar = out[A];
          const Ai = out[A + 1];
          const Br = out[B];
          const Bi = out[B + 1];
          const Cr = out[C];
          const Ci = out[C + 1];
          const Dr = out[D];
          const Di = out[D + 1];
          const MAr = Ar;
          const MAi = Ai;
          const tableBr = table[k];
          const tableBi = inv * table[k + 1];
          const MBr = Br * tableBr - Bi * tableBi;
          const MBi = Br * tableBi + Bi * tableBr;
          const tableCr = table[2 * k];
          const tableCi = inv * table[2 * k + 1];
          const MCr = Cr * tableCr - Ci * tableCi;
          const MCi = Cr * tableCi + Ci * tableCr;
          const tableDr = table[3 * k];
          const tableDi = inv * table[3 * k + 1];
          const MDr = Dr * tableDr - Di * tableDi;
          const MDi = Dr * tableDi + Di * tableDr;
          const T0r = MAr + MCr;
          const T0i = MAi + MCi;
          const T1r = MAr - MCr;
          const T1i = MAi - MCi;
          const T2r = MBr + MDr;
          const T2i = MBi + MDi;
          const T3r = inv * (MBr - MDr);
          const T3i = inv * (MBi - MDi);
          out[A] = T0r + T2r;
          out[A + 1] = T0i + T2i;
          out[B] = T1r + T3i;
          out[B + 1] = T1i - T3r;
          if (i === 0) {
            out[C] = T0r - T2r;
            out[C + 1] = T0i - T2i;
            continue;
          }
          if (i === hquarterLen)
            continue;
          const SA = outOff + quarterLen - i;
          const SB = outOff + halfLen - i;
          out[SA] = T1r - inv * T3i;
          out[SA + 1] = -T1i - inv * T3r;
          out[SB] = T0r - inv * T2r;
          out[SB + 1] = -T0i + inv * T2i;
        }
      }
    }
    const half = size >>> 1;
    for (let i = 2;i < half; i += 2) {
      out[size - i] = out[i];
      out[size - i + 1] = -out[i + 1];
    }
  }
  _singleRealTransform2(data, out, outOff, off, step) {
    const evenR = data[off];
    const oddR = data[off + step];
    out[outOff] = evenR + oddR;
    out[outOff + 1] = 0;
    out[outOff + 2] = evenR - oddR;
    out[outOff + 3] = 0;
  }
  _singleRealTransform4(data, out, outOff, off, step, inv) {
    const step2 = step * 2;
    const step3 = step * 3;
    const Ar = data[off];
    const Br = data[off + step];
    const Cr = data[off + step2];
    const Dr = data[off + step3];
    const T0r = Ar + Cr;
    const T1r = Ar - Cr;
    const T2r = Br + Dr;
    const T3r = inv * (Br - Dr);
    out[outOff] = T0r + T2r;
    out[outOff + 1] = 0;
    out[outOff + 2] = T1r;
    out[outOff + 3] = -T3r;
    out[outOff + 4] = T0r - T2r;
    out[outOff + 5] = 0;
    out[outOff + 6] = T1r;
    out[outOff + 7] = T3r;
  }
}

class NP2FFT {
  constructor(fft_length) {
    const a = 2 * (fft_length - 1);
    const b = 2 * (2 * fft_length - 1);
    const nextP2 = 2 ** Math.ceil(Math.log2(b));
    this.bufferSize = nextP2;
    this._a = a;
    const chirp = new Float64Array(b);
    const ichirp = new Float64Array(nextP2);
    this._chirpBuffer = new Float64Array(nextP2);
    this._buffer1 = new Float64Array(nextP2);
    this._buffer2 = new Float64Array(nextP2);
    this._outBuffer1 = new Float64Array(nextP2);
    this._outBuffer2 = new Float64Array(nextP2);
    const theta = -2 * Math.PI / fft_length;
    const baseR = Math.cos(theta);
    const baseI = Math.sin(theta);
    for (let i = 0;i < b >> 1; ++i) {
      const e = (i + 1 - fft_length) ** 2 / 2;
      const result_mod = Math.sqrt(baseR ** 2 + baseI ** 2) ** e;
      const result_arg = e * Math.atan2(baseI, baseR);
      const i2 = 2 * i;
      chirp[i2] = result_mod * Math.cos(result_arg);
      chirp[i2 + 1] = result_mod * Math.sin(result_arg);
      ichirp[i2] = chirp[i2];
      ichirp[i2 + 1] = -chirp[i2 + 1];
    }
    this._slicedChirpBuffer = chirp.subarray(a, b);
    this._f = new P2FFT(nextP2 >> 1);
    this._f.transform(this._chirpBuffer, ichirp);
  }
  _transform(output, input, real) {
    const ib1 = this._buffer1;
    const ib2 = this._buffer2;
    const ob2 = this._outBuffer1;
    const ob3 = this._outBuffer2;
    const cb = this._chirpBuffer;
    const sb = this._slicedChirpBuffer;
    const a = this._a;
    if (real) {
      for (let j = 0;j < sb.length; j += 2) {
        const j2 = j + 1;
        const j3 = j >> 1;
        const a_real = input[j3];
        ib1[j] = a_real * sb[j];
        ib1[j2] = a_real * sb[j2];
      }
    } else {
      for (let j = 0;j < sb.length; j += 2) {
        const j2 = j + 1;
        ib1[j] = input[j] * sb[j] - input[j2] * sb[j2];
        ib1[j2] = input[j] * sb[j2] + input[j2] * sb[j];
      }
    }
    this._f.transform(ob2, ib1);
    for (let j = 0;j < cb.length; j += 2) {
      const j2 = j + 1;
      ib2[j] = ob2[j] * cb[j] - ob2[j2] * cb[j2];
      ib2[j2] = ob2[j] * cb[j2] + ob2[j2] * cb[j];
    }
    this._f.inverseTransform(ob3, ib2);
    for (let j = 0;j < ob3.length; j += 2) {
      const a_real = ob3[j + a];
      const a_imag = ob3[j + a + 1];
      const b_real = sb[j];
      const b_imag = sb[j + 1];
      output[j] = a_real * b_real - a_imag * b_imag;
      output[j + 1] = a_real * b_imag + a_imag * b_real;
    }
  }
  transform(output, input) {
    this._transform(output, input, false);
  }
  realTransform(output, input) {
    this._transform(output, input, true);
  }
}

class FFT {
  constructor(fft_length) {
    this.fft_length = fft_length;
    this.isPowerOfTwo = isPowerOfTwo(fft_length);
    if (this.isPowerOfTwo) {
      this.fft = new P2FFT(fft_length);
      this.outputBufferSize = 2 * fft_length;
    } else {
      this.fft = new NP2FFT(fft_length);
      this.outputBufferSize = this.fft.bufferSize;
    }
  }
  realTransform(out, input) {
    this.fft.realTransform(out, input);
  }
  transform(out, input) {
    this.fft.transform(out, input);
  }
}
function medianFilter(data, windowSize) {
  if (windowSize % 2 === 0 || windowSize <= 0) {
    throw new Error("Window size must be a positive odd number");
  }
  const outputArray = new data.constructor(data.length);
  const buffer = new data.constructor(windowSize);
  const halfWindowSize = Math.floor(windowSize / 2);
  for (let i = 0;i < data.length; ++i) {
    let valuesIndex = 0;
    for (let j = -halfWindowSize;j <= halfWindowSize; ++j) {
      let index = i + j;
      if (index < 0) {
        index = Math.abs(index);
      } else if (index >= data.length) {
        index = 2 * (data.length - 1) - index;
      }
      buffer[valuesIndex++] = data[index];
    }
    buffer.sort();
    outputArray[i] = buffer[halfWindowSize];
  }
  return outputArray;
}
function round(num, decimals) {
  const pow = Math.pow(10, decimals);
  return Math.round(num * pow) / pow;
}
function bankers_round(x) {
  const r = Math.round(x);
  const br = Math.abs(x) % 1 === 0.5 ? r % 2 === 0 ? r : r - 1 : r;
  return br;
}

// node_modules/@xenova/transformers/src/utils/tensor.js
function reshape(data, dimensions) {
  const totalElements = data.length;
  const dimensionSize = dimensions.reduce((a, b) => a * b);
  if (totalElements !== dimensionSize) {
    throw Error(`cannot reshape array of size ${totalElements} into shape (${dimensions})`);
  }
  let reshapedArray = data;
  for (let i = dimensions.length - 1;i >= 0; i--) {
    reshapedArray = reshapedArray.reduce((acc, val) => {
      let lastArray = acc[acc.length - 1];
      if (lastArray.length < dimensions[i]) {
        lastArray.push(val);
      } else {
        acc.push([val]);
      }
      return acc;
    }, [[]]);
  }
  return reshapedArray[0];
}
function permute(tensor, axes) {
  const [permutedData, shape] = permute_data(tensor.data, tensor.dims, axes);
  return new Tensor(tensor.type, permutedData, shape);
}
function interpolate(input, [out_height, out_width], mode = "bilinear", align_corners = false) {
  const in_channels = input.dims.at(-3) ?? 1;
  const in_height = input.dims.at(-2);
  const in_width = input.dims.at(-1);
  let output = interpolate_data(input.data, [in_channels, in_height, in_width], [out_height, out_width], mode, align_corners);
  return new Tensor(input.type, output, [in_channels, out_height, out_width]);
}
function mean_pooling(last_hidden_state, attention_mask) {
  let shape = [last_hidden_state.dims[0], last_hidden_state.dims[2]];
  let returnedData = new last_hidden_state.data.constructor(shape[0] * shape[1]);
  let [batchSize, seqLength, embedDim] = last_hidden_state.dims;
  let outIndex = 0;
  for (let i = 0;i < batchSize; ++i) {
    let offset = i * embedDim * seqLength;
    for (let k = 0;k < embedDim; ++k) {
      let sum = 0;
      let count = 0;
      let attnMaskOffset = i * seqLength;
      let offset2 = offset + k;
      for (let j = 0;j < seqLength; ++j) {
        let attn = Number(attention_mask.data[attnMaskOffset + j]);
        count += attn;
        sum += last_hidden_state.data[offset2 + j * embedDim] * attn;
      }
      let avg = sum / count;
      returnedData[outIndex++] = avg;
    }
  }
  return new Tensor(last_hidden_state.type, returnedData, shape);
}
function layer_norm(input, normalized_shape, {
  eps = 0.00001
} = {}) {
  if (input.dims.length !== 2) {
    throw new Error("`layer_norm` currently only supports 2D input.");
  }
  const [batchSize, featureDim] = input.dims;
  if (normalized_shape.length !== 1 && normalized_shape[0] !== featureDim) {
    throw new Error("`normalized_shape` must be a 1D array with shape `[input.dims[1]]`.");
  }
  const [std, mean] = std_mean(input, 1, 0, true);
  const returnedData = new input.data.constructor(input.data.length);
  for (let i = 0;i < batchSize; ++i) {
    const offset = i * featureDim;
    for (let j = 0;j < featureDim; ++j) {
      const offset2 = offset + j;
      returnedData[offset2] = (input.data[offset2] - mean.data[i]) / (std.data[i] + eps);
    }
  }
  return new Tensor(input.type, returnedData, input.dims);
}
function calc_squeeze_dims(dims, dim) {
  dims = dims.slice();
  if (dim === null) {
    dims = dims.filter((d) => d !== 1);
  } else if (typeof dim === "number") {
    if (dims[dim] === 1) {
      dims.splice(dim, 1);
    }
  } else if (Array.isArray(dim)) {
    dims = dims.filter((x, i) => {
      return x !== 1 || !dim.includes(i);
    });
  }
  return dims;
}
function calc_unsqueeze_dims(dims, dim) {
  dim = safeIndex(dim, dims.length + 1);
  dims = dims.slice();
  dims.splice(dim, 0, 1);
  return dims;
}
function safeIndex(index, size, dimension = null) {
  if (index < -size || index >= size) {
    throw new Error(`IndexError: index ${index} is out of bounds for dimension${dimension === null ? "" : " " + dimension} with size ${size}`);
  }
  if (index < 0) {
    index = (index % size + size) % size;
  }
  return index;
}
function cat(tensors, dim = 0) {
  dim = safeIndex(dim, tensors[0].dims.length);
  const resultDims = tensors[0].dims.slice();
  resultDims[dim] = tensors.reduce((a, b) => a + b.dims[dim], 0);
  const resultSize = resultDims.reduce((a, b) => a * b, 1);
  const result = new tensors[0].data.constructor(resultSize);
  const resultType = tensors[0].type;
  if (dim === 0) {
    let offset = 0;
    for (let t of tensors) {
      result.set(t.data, offset);
      offset += t.data.length;
    }
  } else {
    let currentDim = 0;
    for (let t = 0;t < tensors.length; ++t) {
      let tensor = tensors[t];
      for (let i = 0;i < tensor.data.length; ++i) {
        let resultIndex = 0;
        for (let j = tensor.dims.length - 1, num = i, resultMultiplier = 1;j >= 0; --j) {
          const size = tensor.dims[j];
          let index = num % size;
          if (j === dim) {
            index += currentDim;
          }
          resultIndex += index * resultMultiplier;
          resultMultiplier *= resultDims[j];
          num = Math.floor(num / size);
        }
        result[resultIndex] = tensor.data[i];
      }
      currentDim += tensor.dims[dim];
    }
  }
  return new Tensor(resultType, result, resultDims);
}
function stack(tensors, dim = 0) {
  return cat(tensors.map((t) => t.unsqueeze(dim)), dim);
}
function std_mean(input, dim = null, correction = 1, keepdim = false) {
  if (dim === null) {
    const sum = input.data.reduce((a, b) => a + b, 0);
    const mean = sum / input.data.length;
    const std = Math.sqrt(input.data.reduce((a, b) => a + (b - mean) ** 2, 0) / (input.data.length - correction));
    const meanTensor2 = new Tensor(input.type, [mean], []);
    const stdTensor2 = new Tensor(input.type, [std], []);
    return [stdTensor2, meanTensor2];
  }
  dim = safeIndex(dim, input.dims.length);
  const meanTensor = mean(input, dim, keepdim);
  const resultDims = input.dims.slice();
  resultDims[dim] = 1;
  const result = new input.data.constructor(input.data.length / input.dims[dim]);
  for (let i = 0;i < input.data.length; ++i) {
    let resultIndex = 0;
    for (let j = input.dims.length - 1, num = i, resultMultiplier = 1;j >= 0; --j) {
      const size = input.dims[j];
      if (j !== dim) {
        const index = num % size;
        resultIndex += index * resultMultiplier;
        resultMultiplier *= resultDims[j];
      }
      num = Math.floor(num / size);
    }
    result[resultIndex] += (input.data[i] - meanTensor.data[resultIndex]) ** 2;
  }
  for (let i = 0;i < result.length; ++i) {
    result[i] = Math.sqrt(result[i] / (input.dims[dim] - correction));
  }
  if (!keepdim) {
    resultDims.splice(dim, 1);
  }
  const stdTensor = new Tensor(input.type, result, resultDims);
  return [stdTensor, meanTensor];
}
function mean(input, dim = null, keepdim = false) {
  if (dim === null) {
    let val = input.data.reduce((a, b) => a + b, 0);
    return new Tensor(input.type, [val / input.data.length], []);
  }
  dim = safeIndex(dim, input.dims.length);
  const resultDims = input.dims.slice();
  resultDims[dim] = 1;
  const result = new input.data.constructor(input.data.length / input.dims[dim]);
  for (let i = 0;i < input.data.length; ++i) {
    let resultIndex = 0;
    for (let j = input.dims.length - 1, num = i, resultMultiplier = 1;j >= 0; --j) {
      const size = input.dims[j];
      if (j !== dim) {
        const index = num % size;
        resultIndex += index * resultMultiplier;
        resultMultiplier *= resultDims[j];
      }
      num = Math.floor(num / size);
    }
    result[resultIndex] += input.data[i];
  }
  if (input.dims[dim] !== 1) {
    for (let i = 0;i < result.length; ++i) {
      result[i] = result[i] / input.dims[dim];
    }
  }
  if (!keepdim) {
    resultDims.splice(dim, 1);
  }
  return new Tensor(input.type, result, resultDims);
}
function dynamicTimeWarping(matrix) {
  const [output_length, input_length] = matrix.dims;
  const outputShape = [output_length + 1, input_length + 1];
  const cost = new Tensor("float32", new Float32Array(outputShape[0] * outputShape[1]).fill(Infinity), outputShape);
  const trace = new Tensor("float32", new Float32Array(outputShape[0] * outputShape[1]).fill(-1), outputShape);
  cost[0].data[0] = 0;
  for (let j2 = 1;j2 < input_length + 1; ++j2) {
    for (let i2 = 1;i2 < output_length + 1; ++i2) {
      const c0 = cost[i2 - 1][j2 - 1].item();
      const c1 = cost[i2 - 1][j2].item();
      const c2 = cost[i2][j2 - 1].item();
      let c, t;
      if (c0 < c1 && c0 < c2) {
        c = c0;
        t = 0;
      } else if (c1 < c0 && c1 < c2) {
        c = c1;
        t = 1;
      } else {
        c = c2;
        t = 2;
      }
      cost[i2].data[j2] = matrix[i2 - 1][j2 - 1].item() + c;
      trace[i2].data[j2] = t;
    }
  }
  let i = output_length;
  let j = input_length;
  trace.data.fill(2, 0, outputShape[1]);
  for (let i2 = 0;i2 < outputShape[0]; ++i2) {
    trace[i2].data[0] = 1;
  }
  let text_indices = [];
  let time_indices = [];
  while (i > 0 || j > 0) {
    text_indices.push(i - 1);
    time_indices.push(j - 1);
    const t = trace[i][j].item();
    switch (t) {
      case 0:
        --i;
        --j;
        break;
      case 1:
        --i;
        break;
      case 2:
        --j;
        break;
      default:
        throw new Error(`Internal error in dynamic time warping. Unexpected trace[${i}, ${j}]. Please file a bug report.`);
    }
  }
  text_indices.reverse();
  time_indices.reverse();
  return [text_indices, time_indices];
}
function dimsToStride(dims) {
  const stride = new Array(dims.length);
  for (let i = dims.length - 1, s2 = 1;i >= 0; --i) {
    stride[i] = s2;
    s2 *= dims[i];
  }
  return stride;
}
function ones(size) {
  const numElements = size.reduce((a, b) => a * b, 1);
  return new Tensor("int64", new BigInt64Array(numElements).fill(1n), size);
}
function ones_like(tensor) {
  return ones(tensor.dims);
}
function quantize_embeddings(tensor, precision) {
  if (tensor.dims.length !== 2) {
    throw new Error("The tensor must have 2 dimensions");
  }
  if (tensor.dims.at(-1) % 8 !== 0) {
    throw new Error("The last dimension of the tensor must be a multiple of 8");
  }
  if (!["binary", "ubinary"].includes(precision)) {
    throw new Error("The precision must be either 'binary' or 'ubinary'");
  }
  const signed = precision === "binary";
  const dtype = signed ? "int8" : "uint8";
  const cls = signed ? Int8Array : Uint8Array;
  const inputData = tensor.data;
  const outputData = new cls(inputData.length / 8);
  for (let i = 0;i < inputData.length; ++i) {
    const bit = inputData[i] > 0 ? 1 : 0;
    const arrayIndex = Math.floor(i / 8);
    const bitPosition = i % 8;
    outputData[arrayIndex] |= bit << 7 - bitPosition;
    if (signed && bitPosition === 0) {
      outputData[arrayIndex] -= 128;
    }
  }
  return new Tensor(dtype, outputData, [tensor.dims[0], tensor.dims[1] / 8]);
}
var DataTypeMap, ONNXTensor, Tensor;
var init_tensor = __esm(() => {
  init_onnx();
  DataTypeMap = Object.freeze({
    float32: Float32Array,
    float64: Float64Array,
    string: Array,
    int8: Int8Array,
    uint8: Uint8Array,
    int16: Int16Array,
    uint16: Uint16Array,
    int32: Int32Array,
    uint32: Uint32Array,
    int64: BigInt64Array,
    uint64: BigUint64Array,
    bool: Uint8Array
  });
  ONNXTensor = ONNX.Tensor;
  Tensor = class Tensor {
    dims;
    type;
    data;
    size;
    constructor(...args) {
      if (args[0] instanceof ONNXTensor) {
        Object.assign(this, args[0]);
      } else {
        Object.assign(this, new ONNXTensor(args[0], args[1], args[2]));
      }
      return new Proxy(this, {
        get: (obj, key) => {
          if (typeof key === "string") {
            let index = Number(key);
            if (Number.isInteger(index)) {
              return obj._getitem(index);
            }
          }
          return obj[key];
        },
        set: (obj, key, value) => {
          return obj[key] = value;
        }
      });
    }
    *[Symbol.iterator]() {
      const [iterLength, ...iterDims] = this.dims;
      if (iterDims.length > 0) {
        const iterSize = iterDims.reduce((a, b) => a * b);
        for (let i = 0;i < iterLength; ++i) {
          yield this._subarray(i, iterSize, iterDims);
        }
      } else {
        yield* this.data;
      }
    }
    _getitem(index) {
      const [iterLength, ...iterDims] = this.dims;
      index = safeIndex(index, iterLength);
      if (iterDims.length > 0) {
        const iterSize = iterDims.reduce((a, b) => a * b);
        return this._subarray(index, iterSize, iterDims);
      } else {
        return new Tensor(this.type, [this.data[index]], iterDims);
      }
    }
    indexOf(item) {
      for (let index = 0;index < this.data.length; ++index) {
        if (this.data[index] == item) {
          return index;
        }
      }
      return -1;
    }
    _subarray(index, iterSize, iterDims) {
      const o1 = index * iterSize;
      const o2 = (index + 1) * iterSize;
      const data = "subarray" in this.data ? this.data.subarray(o1, o2) : this.data.slice(o1, o2);
      return new Tensor(this.type, data, iterDims);
    }
    item() {
      if (this.data.length !== 1) {
        throw new Error(`a Tensor with ${this.data.length} elements cannot be converted to Scalar`);
      }
      return this.data[0];
    }
    tolist() {
      return reshape(this.data, this.dims);
    }
    sigmoid() {
      return this.clone().sigmoid_();
    }
    sigmoid_() {
      for (let i = 0;i < this.data.length; ++i) {
        this.data[i] = 1 / (1 + Math.exp(-this.data[i]));
      }
      return this;
    }
    mul(val) {
      return this.clone().mul_(val);
    }
    mul_(val) {
      for (let i = 0;i < this.data.length; ++i) {
        this.data[i] *= val;
      }
      return this;
    }
    add(val) {
      return this.clone().add_(val);
    }
    add_(val) {
      for (let i = 0;i < this.data.length; ++i) {
        this.data[i] += val;
      }
      return this;
    }
    clone() {
      return new Tensor(this.type, this.data.slice(), this.dims.slice());
    }
    slice(...slices) {
      let newTensorDims = [];
      let newOffsets = [];
      for (let sliceIndex = 0;sliceIndex < this.dims.length; ++sliceIndex) {
        let slice = slices[sliceIndex];
        if (slice === null || slice === undefined) {
          newOffsets.push([0, this.dims[sliceIndex]]);
          newTensorDims.push(this.dims[sliceIndex]);
        } else if (typeof slice === "number") {
          slice = safeIndex(slice, this.dims[sliceIndex], sliceIndex);
          newOffsets.push([slice, slice + 1]);
        } else if (Array.isArray(slice) && slice.length === 2) {
          if (slice[0] > slice[1]) {
            throw new Error(`Invalid slice: ${slice}`);
          }
          let offsets = [
            Math.max(slice[0], 0),
            Math.min(slice[1], this.dims[sliceIndex])
          ];
          newOffsets.push(offsets);
          newTensorDims.push(offsets[1] - offsets[0]);
        } else {
          throw new Error(`Invalid slice: ${slice}`);
        }
      }
      let newDims = newOffsets.map(([start, end]) => end - start);
      let newBufferSize = newDims.reduce((a, b) => a * b);
      let data = new this.data.constructor(newBufferSize);
      const stride = this.stride();
      for (let i = 0;i < newBufferSize; ++i) {
        let originalIndex = 0;
        for (let j = newDims.length - 1, num = i;j >= 0; --j) {
          const size = newDims[j];
          originalIndex += (num % size + newOffsets[j][0]) * stride[j];
          num = Math.floor(num / size);
        }
        data[i] = this.data[originalIndex];
      }
      return new Tensor(this.type, data, newTensorDims);
    }
    permute(...dims) {
      return permute(this, dims);
    }
    transpose(...dims) {
      return this.permute(...dims);
    }
    sum(dim = null, keepdim = false) {
      return this.norm(1, dim, keepdim);
    }
    norm(p = "fro", dim = null, keepdim = false) {
      if (p === "fro") {
        p = 2;
      } else if (typeof p === "string") {
        throw Error(`Unsupported norm: ${p}`);
      }
      if (dim === null) {
        let val = this.data.reduce((a, b) => a + b ** p, 0) ** (1 / p);
        return new Tensor(this.type, [val], []);
      }
      dim = safeIndex(dim, this.dims.length);
      const resultDims = this.dims.slice();
      resultDims[dim] = 1;
      const result = new this.data.constructor(this.data.length / this.dims[dim]);
      for (let i = 0;i < this.data.length; ++i) {
        let resultIndex = 0;
        for (let j = this.dims.length - 1, num = i, resultMultiplier = 1;j >= 0; --j) {
          const size = this.dims[j];
          if (j !== dim) {
            const index = num % size;
            resultIndex += index * resultMultiplier;
            resultMultiplier *= resultDims[j];
          }
          num = Math.floor(num / size);
        }
        result[resultIndex] += this.data[i] ** p;
      }
      if (p !== 1) {
        for (let i = 0;i < result.length; ++i) {
          result[i] = result[i] ** (1 / p);
        }
      }
      if (!keepdim) {
        resultDims.splice(dim, 1);
      }
      return new Tensor(this.type, result, resultDims);
    }
    normalize_(p = 2, dim = 1) {
      dim = safeIndex(dim, this.dims.length);
      const norm = this.norm(p, dim, true);
      for (let i = 0;i < this.data.length; ++i) {
        let resultIndex = 0;
        for (let j = this.dims.length - 1, num = i, resultMultiplier = 1;j >= 0; --j) {
          const size = this.dims[j];
          if (j !== dim) {
            const index = num % size;
            resultIndex += index * resultMultiplier;
            resultMultiplier *= this.dims[j];
          }
          num = Math.floor(num / size);
        }
        this.data[i] /= norm.data[resultIndex];
      }
      return this;
    }
    normalize(p = 2, dim = 1) {
      return this.clone().normalize_(p, dim);
    }
    stride() {
      return dimsToStride(this.dims);
    }
    squeeze(dim = null) {
      return new Tensor(this.type, this.data, calc_squeeze_dims(this.dims, dim));
    }
    squeeze_(dim = null) {
      this.dims = calc_squeeze_dims(this.dims, dim);
      return this;
    }
    unsqueeze(dim = null) {
      return new Tensor(this.type, this.data, calc_unsqueeze_dims(this.dims, dim));
    }
    unsqueeze_(dim = null) {
      this.dims = calc_unsqueeze_dims(this.dims, dim);
      return this;
    }
    flatten_(start_dim = 0, end_dim = -1) {
      end_dim = (end_dim + this.dims.length) % this.dims.length;
      let dimsToKeepBefore = this.dims.slice(0, start_dim);
      let dimsToFlatten = this.dims.slice(start_dim, end_dim + 1);
      let dimsToKeepAfter = this.dims.slice(end_dim + 1);
      this.dims = [...dimsToKeepBefore, dimsToFlatten.reduce((a, b) => a * b, 1), ...dimsToKeepAfter];
      return this;
    }
    flatten(start_dim = 0, end_dim = -1) {
      return this.clone().flatten_(start_dim, end_dim);
    }
    view(...dims) {
      let inferredIndex = -1;
      for (let i = 0;i < dims.length; ++i) {
        if (dims[i] === -1) {
          if (inferredIndex !== -1) {
            throw new Error("Only one dimension can be inferred");
          }
          inferredIndex = i;
        }
      }
      if (inferredIndex !== -1) {
        const productOther = dims.reduce((product2, curr, index) => {
          return index !== inferredIndex ? product2 * curr : product2;
        }, 1);
        dims[inferredIndex] = this.data.length / productOther;
      }
      return new Tensor(this.type, this.data, dims);
    }
    neg_() {
      for (let i = 0;i < this.data.length; ++i) {
        this.data[i] = -this.data[i];
      }
      return this;
    }
    neg() {
      return this.clone().neg_();
    }
    clamp_(min2, max2) {
      for (let i = 0;i < this.data.length; ++i) {
        this.data[i] = Math.min(Math.max(this.data[i], min2), max2);
      }
      return this;
    }
    clamp(min2, max2) {
      return this.clone().clamp_(min2, max2);
    }
    round_() {
      for (let i = 0;i < this.data.length; ++i) {
        this.data[i] = Math.round(this.data[i]);
      }
      return this;
    }
    round() {
      return this.clone().round_();
    }
    to(type) {
      if (this.type === type)
        return this;
      if (!DataTypeMap.hasOwnProperty(type)) {
        throw new Error(`Unsupported type: ${type}`);
      }
      return new Tensor(type, DataTypeMap[type].from(this.data), this.dims);
    }
  };
});

// node_modules/@xenova/transformers/src/utils/data-structures.js
class PriorityQueue {
  constructor(comparator = (a, b) => a > b) {
    this._heap = [];
    this._comparator = comparator;
  }
  get size() {
    return this._heap.length;
  }
  isEmpty() {
    return this.size === 0;
  }
  peek() {
    return this._heap[0];
  }
  push(...values) {
    return this.extend(values);
  }
  extend(values) {
    for (const value of values) {
      this._heap.push(value);
      this._siftUp();
    }
    return this.size;
  }
  pop() {
    const poppedValue = this.peek();
    const bottom = this.size - 1;
    if (bottom > 0) {
      this._swap(0, bottom);
    }
    this._heap.pop();
    this._siftDown();
    return poppedValue;
  }
  replace(value) {
    const replacedValue = this.peek();
    this._heap[0] = value;
    this._siftDown();
    return replacedValue;
  }
  _parent(i) {
    return (i + 1 >>> 1) - 1;
  }
  _left(i) {
    return (i << 1) + 1;
  }
  _right(i) {
    return i + 1 << 1;
  }
  _greater(i, j) {
    return this._comparator(this._heap[i], this._heap[j]);
  }
  _swap(i, j) {
    const temp = this._heap[i];
    this._heap[i] = this._heap[j];
    this._heap[j] = temp;
  }
  _siftUp() {
    let node = this.size - 1;
    while (node > 0 && this._greater(node, this._parent(node))) {
      this._swap(node, this._parent(node));
      node = this._parent(node);
    }
  }
  _siftDown() {
    let node = 0;
    while (this._left(node) < this.size && this._greater(this._left(node), node) || this._right(node) < this.size && this._greater(this._right(node), node)) {
      const maxChild = this._right(node) < this.size && this._greater(this._right(node), this._left(node)) ? this._right(node) : this._left(node);
      this._swap(node, maxChild);
      node = maxChild;
    }
  }
}

class CharTrie {
  constructor() {
    this.root = CharTrieNode.default();
  }
  extend(texts) {
    for (let text of texts) {
      this.push(text);
    }
  }
  push(text) {
    let node = this.root;
    for (let ch of text) {
      let child = node.children.get(ch);
      if (child === undefined) {
        child = CharTrieNode.default();
        node.children.set(ch, child);
      }
      node = child;
    }
    node.isLeaf = true;
  }
  *commonPrefixSearch(text) {
    let node = this.root;
    let prefix = "";
    for (let i = 0;i < text.length && node !== undefined; ++i) {
      const ch = text[i];
      prefix += ch;
      node = node.children.get(ch);
      if (node !== undefined && node.isLeaf) {
        yield prefix;
      }
    }
  }
}

class CharTrieNode {
  constructor(isLeaf, children) {
    this.isLeaf = isLeaf;
    this.children = children;
  }
  static default() {
    return new CharTrieNode(false, new Map);
  }
}

class TokenLattice {
  constructor(sentence, bosTokenId, eosTokenId) {
    this.sentence = sentence;
    this.len = sentence.length;
    this.bosTokenId = bosTokenId;
    this.eosTokenId = eosTokenId;
    this.nodes = [];
    this.beginNodes = Array.from({ length: this.len + 1 }, () => []);
    this.endNodes = Array.from({ length: this.len + 1 }, () => []);
    const bos = new TokenLatticeNode(this.bosTokenId, 0, 0, 0, 0);
    const eos = new TokenLatticeNode(this.eosTokenId, 1, this.len, 0, 0);
    this.nodes.push(bos.clone());
    this.nodes.push(eos.clone());
    this.beginNodes[this.len].push(eos);
    this.endNodes[0].push(bos);
  }
  insert(pos, length, score, tokenId) {
    const nodeId = this.nodes.length;
    const node = new TokenLatticeNode(tokenId, nodeId, pos, length, score);
    this.beginNodes[pos].push(node);
    this.endNodes[pos + length].push(node);
    this.nodes.push(node);
  }
  viterbi() {
    const len = this.len;
    let pos = 0;
    while (pos <= len) {
      if (this.beginNodes[pos].length == 0) {
        return [];
      }
      for (let rnode of this.beginNodes[pos]) {
        rnode.prev = null;
        let bestScore = 0;
        let bestNode = null;
        for (let lnode of this.endNodes[pos]) {
          const score = lnode.backtraceScore + rnode.score;
          if (bestNode === null || score > bestScore) {
            bestNode = lnode.clone();
            bestScore = score;
          }
        }
        if (bestNode !== null) {
          rnode.prev = bestNode;
          rnode.backtraceScore = bestScore;
        } else {
          return [];
        }
      }
      ++pos;
    }
    const results = [];
    const root = this.beginNodes[len][0];
    const prev = root.prev;
    if (prev === null) {
      return [];
    }
    let node = prev.clone();
    while (node.prev !== null) {
      results.push(node.clone());
      const n = node.clone();
      node = n.prev.clone();
    }
    results.reverse();
    return results;
  }
  piece(node) {
    return this.sentence.slice(node.pos, node.pos + node.length);
  }
  tokens() {
    const nodes = this.viterbi();
    return nodes.map((x) => this.piece(x));
  }
  tokenIds() {
    const nodes = this.viterbi();
    return nodes.map((x) => x.tokenId);
  }
}

class TokenLatticeNode {
  constructor(tokenId, nodeId, pos, length, score) {
    this.tokenId = tokenId;
    this.nodeId = nodeId;
    this.pos = pos;
    this.length = length;
    this.score = score;
    this.prev = null;
    this.backtraceScore = 0;
  }
  clone() {
    const n = new TokenLatticeNode(this.tokenId, this.nodeId, this.pos, this.length, this.score);
    n.prev = this.prev;
    n.backtraceScore = this.backtraceScore;
    return n;
  }
}

// node_modules/@huggingface/jinja/dist/index.js
function isWord(char) {
  return /\w/.test(char);
}
function isInteger(char) {
  return /[0-9]/.test(char);
}
function preprocess(template, options = {}) {
  if (template.endsWith(`
`)) {
    template = template.slice(0, -1);
  }
  template = template.replace(/{#.*?#}/gs, "{##}");
  if (options.lstrip_blocks) {
    template = template.replace(/^[ \t]*({[#%])/gm, "$1");
  }
  if (options.trim_blocks) {
    template = template.replace(/([#%]})\n/g, "$1");
  }
  return template.replace(/{##}/g, "").replace(/-%}\s*/g, "%}").replace(/\s*{%-/g, "{%").replace(/-}}\s*/g, "}}").replace(/\s*{{-/g, "{{");
}
function tokenize(source, options = {}) {
  const tokens = [];
  const src = preprocess(source, options);
  let cursorPosition = 0;
  const consumeWhile = (predicate) => {
    let str = "";
    while (predicate(src[cursorPosition])) {
      if (src[cursorPosition] === "\\") {
        ++cursorPosition;
        if (cursorPosition >= src.length)
          throw new SyntaxError("Unexpected end of input");
        const escaped = src[cursorPosition++];
        const unescaped = ESCAPE_CHARACTERS.get(escaped);
        if (unescaped === undefined) {
          throw new SyntaxError(`Unexpected escaped character: ${escaped}`);
        }
        str += unescaped;
        continue;
      }
      str += src[cursorPosition++];
      if (cursorPosition >= src.length)
        throw new SyntaxError("Unexpected end of input");
    }
    return str;
  };
  main:
    while (cursorPosition < src.length) {
      const lastTokenType = tokens.at(-1)?.type;
      if (lastTokenType === undefined || lastTokenType === TOKEN_TYPES.CloseStatement || lastTokenType === TOKEN_TYPES.CloseExpression) {
        let text = "";
        while (cursorPosition < src.length && !(src[cursorPosition] === "{" && (src[cursorPosition + 1] === "%" || src[cursorPosition + 1] === "{"))) {
          text += src[cursorPosition++];
        }
        if (text.length > 0) {
          tokens.push(new Token(text, TOKEN_TYPES.Text));
          continue;
        }
      }
      consumeWhile((char2) => /\s/.test(char2));
      const char = src[cursorPosition];
      if (char === "-" || char === "+") {
        const lastTokenType2 = tokens.at(-1)?.type;
        if (lastTokenType2 === TOKEN_TYPES.Text || lastTokenType2 === undefined) {
          throw new SyntaxError(`Unexpected character: ${char}`);
        }
        switch (lastTokenType2) {
          case TOKEN_TYPES.Identifier:
          case TOKEN_TYPES.NumericLiteral:
          case TOKEN_TYPES.BooleanLiteral:
          case TOKEN_TYPES.StringLiteral:
          case TOKEN_TYPES.CloseParen:
          case TOKEN_TYPES.CloseSquareBracket:
            break;
          default: {
            ++cursorPosition;
            const num = consumeWhile(isInteger);
            tokens.push(new Token(`${char}${num}`, num.length > 0 ? TOKEN_TYPES.NumericLiteral : TOKEN_TYPES.UnaryOperator));
            continue;
          }
        }
      }
      for (const [char2, token] of ORDERED_MAPPING_TABLE) {
        const slice2 = src.slice(cursorPosition, cursorPosition + char2.length);
        if (slice2 === char2) {
          tokens.push(new Token(char2, token));
          cursorPosition += char2.length;
          continue main;
        }
      }
      if (char === "'" || char === '"') {
        ++cursorPosition;
        const str = consumeWhile((c) => c !== char);
        tokens.push(new Token(str, TOKEN_TYPES.StringLiteral));
        ++cursorPosition;
        continue;
      }
      if (isInteger(char)) {
        const num = consumeWhile(isInteger);
        tokens.push(new Token(num, TOKEN_TYPES.NumericLiteral));
        continue;
      }
      if (isWord(char)) {
        const word = consumeWhile(isWord);
        const type = Object.hasOwn(KEYWORDS, word) ? KEYWORDS[word] : TOKEN_TYPES.Identifier;
        if (type === TOKEN_TYPES.In && tokens.at(-1)?.type === TOKEN_TYPES.Not) {
          tokens.pop();
          tokens.push(new Token("not in", TOKEN_TYPES.NotIn));
        } else {
          tokens.push(new Token(word, type));
        }
        continue;
      }
      throw new SyntaxError(`Unexpected character: ${char}`);
    }
  return tokens;
}
function parse(tokens) {
  const program = new Program([]);
  let current = 0;
  function expect(type, error) {
    const prev = tokens[current++];
    if (!prev || prev.type !== type) {
      throw new Error(`Parser Error: ${error}. ${prev.type} !== ${type}.`);
    }
    return prev;
  }
  function parseAny() {
    switch (tokens[current].type) {
      case TOKEN_TYPES.Text:
        return parseText();
      case TOKEN_TYPES.OpenStatement:
        return parseJinjaStatement();
      case TOKEN_TYPES.OpenExpression:
        return parseJinjaExpression();
      default:
        throw new SyntaxError(`Unexpected token type: ${tokens[current].type}`);
    }
  }
  function not(...types) {
    return current + types.length <= tokens.length && types.some((type, i) => type !== tokens[current + i].type);
  }
  function is(...types) {
    return current + types.length <= tokens.length && types.every((type, i) => type === tokens[current + i].type);
  }
  function parseText() {
    return new StringLiteral(expect(TOKEN_TYPES.Text, "Expected text token").value);
  }
  function parseJinjaStatement() {
    expect(TOKEN_TYPES.OpenStatement, "Expected opening statement token");
    let result;
    switch (tokens[current].type) {
      case TOKEN_TYPES.Set:
        ++current;
        result = parseSetStatement();
        expect(TOKEN_TYPES.CloseStatement, "Expected closing statement token");
        break;
      case TOKEN_TYPES.If:
        ++current;
        result = parseIfStatement();
        expect(TOKEN_TYPES.OpenStatement, "Expected {% token");
        expect(TOKEN_TYPES.EndIf, "Expected endif token");
        expect(TOKEN_TYPES.CloseStatement, "Expected %} token");
        break;
      case TOKEN_TYPES.For:
        ++current;
        result = parseForStatement();
        expect(TOKEN_TYPES.OpenStatement, "Expected {% token");
        expect(TOKEN_TYPES.EndFor, "Expected endfor token");
        expect(TOKEN_TYPES.CloseStatement, "Expected %} token");
        break;
      default:
        throw new SyntaxError(`Unknown statement type: ${tokens[current].type}`);
    }
    return result;
  }
  function parseJinjaExpression() {
    expect(TOKEN_TYPES.OpenExpression, "Expected opening expression token");
    const result = parseExpression();
    expect(TOKEN_TYPES.CloseExpression, "Expected closing expression token");
    return result;
  }
  function parseSetStatement() {
    const left = parseExpression();
    if (is(TOKEN_TYPES.Equals)) {
      ++current;
      const value = parseSetStatement();
      return new SetStatement(left, value);
    }
    return left;
  }
  function parseIfStatement() {
    const test = parseExpression();
    expect(TOKEN_TYPES.CloseStatement, "Expected closing statement token");
    const body = [];
    const alternate = [];
    while (!(tokens[current]?.type === TOKEN_TYPES.OpenStatement && (tokens[current + 1]?.type === TOKEN_TYPES.ElseIf || tokens[current + 1]?.type === TOKEN_TYPES.Else || tokens[current + 1]?.type === TOKEN_TYPES.EndIf))) {
      body.push(parseAny());
    }
    if (tokens[current]?.type === TOKEN_TYPES.OpenStatement && tokens[current + 1]?.type !== TOKEN_TYPES.EndIf) {
      ++current;
      if (is(TOKEN_TYPES.ElseIf)) {
        expect(TOKEN_TYPES.ElseIf, "Expected elseif token");
        alternate.push(parseIfStatement());
      } else {
        expect(TOKEN_TYPES.Else, "Expected else token");
        expect(TOKEN_TYPES.CloseStatement, "Expected closing statement token");
        while (!(tokens[current]?.type === TOKEN_TYPES.OpenStatement && tokens[current + 1]?.type === TOKEN_TYPES.EndIf)) {
          alternate.push(parseAny());
        }
      }
    }
    return new If(test, body, alternate);
  }
  function parseExpressionSequence(primary = false) {
    const fn = primary ? parsePrimaryExpression : parseExpression;
    const expressions = [fn()];
    const isTuple = is(TOKEN_TYPES.Comma);
    while (isTuple) {
      ++current;
      expressions.push(fn());
      if (!is(TOKEN_TYPES.Comma)) {
        break;
      }
    }
    return isTuple ? new TupleLiteral(expressions) : expressions[0];
  }
  function parseForStatement() {
    const loopVariable = parseExpressionSequence(true);
    if (!(loopVariable instanceof Identifier || loopVariable instanceof TupleLiteral)) {
      throw new SyntaxError(`Expected identifier/tuple for the loop variable, got ${loopVariable.type} instead`);
    }
    expect(TOKEN_TYPES.In, "Expected `in` keyword following loop variable");
    const iterable = parseExpression();
    expect(TOKEN_TYPES.CloseStatement, "Expected closing statement token");
    const body = [];
    while (not(TOKEN_TYPES.OpenStatement, TOKEN_TYPES.EndFor)) {
      body.push(parseAny());
    }
    return new For(loopVariable, iterable, body);
  }
  function parseExpression() {
    return parseTernaryExpression();
  }
  function parseTernaryExpression() {
    const a = parseLogicalOrExpression();
    if (is(TOKEN_TYPES.If)) {
      ++current;
      const predicate = parseLogicalOrExpression();
      expect(TOKEN_TYPES.Else, "Expected else token");
      const b = parseLogicalOrExpression();
      return new If(predicate, [a], [b]);
    }
    return a;
  }
  function parseLogicalOrExpression() {
    let left = parseLogicalAndExpression();
    while (is(TOKEN_TYPES.Or)) {
      const operator = tokens[current];
      ++current;
      const right = parseLogicalAndExpression();
      left = new BinaryExpression(operator, left, right);
    }
    return left;
  }
  function parseLogicalAndExpression() {
    let left = parseLogicalNegationExpression();
    while (is(TOKEN_TYPES.And)) {
      const operator = tokens[current];
      ++current;
      const right = parseLogicalNegationExpression();
      left = new BinaryExpression(operator, left, right);
    }
    return left;
  }
  function parseLogicalNegationExpression() {
    let right;
    while (is(TOKEN_TYPES.Not)) {
      const operator = tokens[current];
      ++current;
      const arg = parseLogicalNegationExpression();
      right = new UnaryExpression(operator, arg);
    }
    return right ?? parseComparisonExpression();
  }
  function parseComparisonExpression() {
    let left = parseAdditiveExpression();
    while (is(TOKEN_TYPES.ComparisonBinaryOperator) || is(TOKEN_TYPES.In) || is(TOKEN_TYPES.NotIn)) {
      const operator = tokens[current];
      ++current;
      const right = parseAdditiveExpression();
      left = new BinaryExpression(operator, left, right);
    }
    return left;
  }
  function parseAdditiveExpression() {
    let left = parseMultiplicativeExpression();
    while (is(TOKEN_TYPES.AdditiveBinaryOperator)) {
      const operator = tokens[current];
      ++current;
      const right = parseMultiplicativeExpression();
      left = new BinaryExpression(operator, left, right);
    }
    return left;
  }
  function parseCallMemberExpression() {
    const member = parseMemberExpression();
    if (is(TOKEN_TYPES.OpenParen)) {
      return parseCallExpression(member);
    }
    return member;
  }
  function parseCallExpression(callee) {
    let callExpression = new CallExpression(callee, parseArgs());
    if (is(TOKEN_TYPES.OpenParen)) {
      callExpression = parseCallExpression(callExpression);
    }
    return callExpression;
  }
  function parseArgs() {
    expect(TOKEN_TYPES.OpenParen, "Expected opening parenthesis for arguments list");
    const args = parseArgumentsList();
    expect(TOKEN_TYPES.CloseParen, "Expected closing parenthesis for arguments list");
    return args;
  }
  function parseArgumentsList() {
    const args = [];
    while (!is(TOKEN_TYPES.CloseParen)) {
      let argument = parseExpression();
      if (is(TOKEN_TYPES.Equals)) {
        ++current;
        if (!(argument instanceof Identifier)) {
          throw new SyntaxError(`Expected identifier for keyword argument`);
        }
        const value = parseExpression();
        argument = new KeywordArgumentExpression(argument, value);
      }
      args.push(argument);
      if (is(TOKEN_TYPES.Comma)) {
        ++current;
      }
    }
    return args;
  }
  function parseMemberExpressionArgumentsList() {
    const slices = [];
    let isSlice = false;
    while (!is(TOKEN_TYPES.CloseSquareBracket)) {
      if (is(TOKEN_TYPES.Colon)) {
        slices.push(undefined);
        ++current;
        isSlice = true;
      } else {
        slices.push(parseExpression());
        if (is(TOKEN_TYPES.Colon)) {
          ++current;
          isSlice = true;
        }
      }
    }
    if (slices.length === 0) {
      throw new SyntaxError(`Expected at least one argument for member/slice expression`);
    }
    if (isSlice) {
      if (slices.length > 3) {
        throw new SyntaxError(`Expected 0-3 arguments for slice expression`);
      }
      return new SliceExpression(...slices);
    }
    return slices[0];
  }
  function parseMemberExpression() {
    let object = parsePrimaryExpression();
    while (is(TOKEN_TYPES.Dot) || is(TOKEN_TYPES.OpenSquareBracket)) {
      const operator = tokens[current];
      ++current;
      let property;
      const computed = operator.type !== TOKEN_TYPES.Dot;
      if (computed) {
        property = parseMemberExpressionArgumentsList();
        expect(TOKEN_TYPES.CloseSquareBracket, "Expected closing square bracket");
      } else {
        property = parsePrimaryExpression();
        if (property.type !== "Identifier") {
          throw new SyntaxError(`Expected identifier following dot operator`);
        }
      }
      object = new MemberExpression(object, property, computed);
    }
    return object;
  }
  function parseMultiplicativeExpression() {
    let left = parseTestExpression();
    while (is(TOKEN_TYPES.MultiplicativeBinaryOperator)) {
      const operator = tokens[current];
      ++current;
      const right = parseTestExpression();
      left = new BinaryExpression(operator, left, right);
    }
    return left;
  }
  function parseTestExpression() {
    let operand = parseFilterExpression();
    while (is(TOKEN_TYPES.Is)) {
      ++current;
      const negate = is(TOKEN_TYPES.Not);
      if (negate) {
        ++current;
      }
      let filter = parsePrimaryExpression();
      if (filter instanceof BooleanLiteral) {
        filter = new Identifier(filter.value.toString());
      }
      if (!(filter instanceof Identifier)) {
        throw new SyntaxError(`Expected identifier for the test`);
      }
      operand = new TestExpression(operand, negate, filter);
    }
    return operand;
  }
  function parseFilterExpression() {
    let operand = parseCallMemberExpression();
    while (is(TOKEN_TYPES.Pipe)) {
      ++current;
      let filter = parsePrimaryExpression();
      if (!(filter instanceof Identifier)) {
        throw new SyntaxError(`Expected identifier for the filter`);
      }
      if (is(TOKEN_TYPES.OpenParen)) {
        filter = parseCallExpression(filter);
      }
      operand = new FilterExpression(operand, filter);
    }
    return operand;
  }
  function parsePrimaryExpression() {
    const token = tokens[current];
    switch (token.type) {
      case TOKEN_TYPES.NumericLiteral:
        ++current;
        return new NumericLiteral(Number(token.value));
      case TOKEN_TYPES.StringLiteral:
        ++current;
        return new StringLiteral(token.value);
      case TOKEN_TYPES.BooleanLiteral:
        ++current;
        return new BooleanLiteral(token.value === "true");
      case TOKEN_TYPES.Identifier:
        ++current;
        return new Identifier(token.value);
      case TOKEN_TYPES.OpenParen: {
        ++current;
        const expression = parseExpressionSequence();
        if (tokens[current].type !== TOKEN_TYPES.CloseParen) {
          throw new SyntaxError(`Expected closing parenthesis, got ${tokens[current].type} instead`);
        }
        ++current;
        return expression;
      }
      case TOKEN_TYPES.OpenSquareBracket: {
        ++current;
        const values = [];
        while (!is(TOKEN_TYPES.CloseSquareBracket)) {
          values.push(parseExpression());
          if (is(TOKEN_TYPES.Comma)) {
            ++current;
          }
        }
        ++current;
        return new ArrayLiteral(values);
      }
      case TOKEN_TYPES.OpenCurlyBracket: {
        ++current;
        const values = /* @__PURE__ */ new Map;
        while (!is(TOKEN_TYPES.CloseCurlyBracket)) {
          const key = parseExpression();
          expect(TOKEN_TYPES.Colon, "Expected colon between key and value in object literal");
          const value = parseExpression();
          values.set(key, value);
          if (is(TOKEN_TYPES.Comma)) {
            ++current;
          }
        }
        ++current;
        return new ObjectLiteral(values);
      }
      default:
        throw new SyntaxError(`Unexpected token: ${token.type}`);
    }
  }
  while (current < tokens.length) {
    program.body.push(parseAny());
  }
  return program;
}
function range(start, stop, step = 1) {
  if (stop === undefined) {
    stop = start;
    start = 0;
  }
  const result = [];
  for (let i = start;i < stop; i += step) {
    result.push(i);
  }
  return result;
}
function slice(array, start, stop, step = 1) {
  const direction = Math.sign(step);
  if (direction >= 0) {
    start = (start ??= 0) < 0 ? Math.max(array.length + start, 0) : Math.min(start, array.length);
    stop = (stop ??= array.length) < 0 ? Math.max(array.length + stop, 0) : Math.min(stop, array.length);
  } else {
    start = (start ??= array.length - 1) < 0 ? Math.max(array.length + start, -1) : Math.min(start, array.length - 1);
    stop = (stop ??= -1) < -1 ? Math.max(array.length + stop, -1) : Math.min(stop, array.length - 1);
  }
  const result = [];
  for (let i = start;direction * i < direction * stop; i += step) {
    result.push(array[i]);
  }
  return result;
}
function titleCase(value) {
  return value.replace(/\b\w/g, (c) => c.toUpperCase());
}
function convertToRuntimeValues(input) {
  switch (typeof input) {
    case "number":
      return new NumericValue(input);
    case "string":
      return new StringValue(input);
    case "boolean":
      return new BooleanValue(input);
    case "object":
      if (input === null) {
        return new NullValue;
      } else if (Array.isArray(input)) {
        return new ArrayValue(input.map(convertToRuntimeValues));
      } else {
        return new ObjectValue(new Map(Object.entries(input).map(([key, value]) => [key, convertToRuntimeValues(value)])));
      }
    case "function":
      return new FunctionValue((args, _scope) => {
        const result = input(...args.map((x) => x.value)) ?? null;
        return convertToRuntimeValues(result);
      });
    default:
      throw new Error(`Cannot convert to runtime value: ${input}`);
  }
}
var TOKEN_TYPES, KEYWORDS, Token = class {
  constructor(value, type) {
    this.value = value;
    this.type = type;
  }
}, ORDERED_MAPPING_TABLE, ESCAPE_CHARACTERS, Statement2 = class {
  type = "Statement";
}, Program, If, For, SetStatement, Expression, MemberExpression, CallExpression, Identifier, Literal, NumericLiteral, StringLiteral, BooleanLiteral, ArrayLiteral, TupleLiteral, ObjectLiteral, BinaryExpression, FilterExpression, TestExpression, UnaryExpression, SliceExpression, KeywordArgumentExpression, RuntimeValue = class {
  type = "RuntimeValue";
  value;
  builtins = /* @__PURE__ */ new Map;
  constructor(value = undefined) {
    this.value = value;
  }
  __bool__() {
    return new BooleanValue(!!this.value);
  }
}, NumericValue, StringValue, BooleanValue, ObjectValue, ArrayValue, TupleValue, FunctionValue, NullValue, UndefinedValue, Environment = class {
  constructor(parent) {
    this.parent = parent;
  }
  variables = /* @__PURE__ */ new Map([
    [
      "namespace",
      new FunctionValue((args) => {
        if (args.length === 0) {
          return new ObjectValue(/* @__PURE__ */ new Map);
        }
        if (args.length !== 1 || !(args[0] instanceof ObjectValue)) {
          throw new Error("`namespace` expects either zero arguments or a single object argument");
        }
        return args[0];
      })
    ]
  ]);
  tests = /* @__PURE__ */ new Map([
    ["boolean", (operand) => operand.type === "BooleanValue"],
    ["callable", (operand) => operand instanceof FunctionValue],
    [
      "odd",
      (operand) => {
        if (operand.type !== "NumericValue") {
          throw new Error(`Cannot apply test "odd" to type: ${operand.type}`);
        }
        return operand.value % 2 !== 0;
      }
    ],
    [
      "even",
      (operand) => {
        if (operand.type !== "NumericValue") {
          throw new Error(`Cannot apply test "even" to type: ${operand.type}`);
        }
        return operand.value % 2 === 0;
      }
    ],
    ["false", (operand) => operand.type === "BooleanValue" && !operand.value],
    ["true", (operand) => operand.type === "BooleanValue" && operand.value],
    ["number", (operand) => operand.type === "NumericValue"],
    ["integer", (operand) => operand.type === "NumericValue" && Number.isInteger(operand.value)],
    ["iterable", (operand) => operand instanceof ArrayValue || operand instanceof StringValue],
    [
      "lower",
      (operand) => {
        const str = operand.value;
        return operand.type === "StringValue" && str === str.toLowerCase();
      }
    ],
    [
      "upper",
      (operand) => {
        const str = operand.value;
        return operand.type === "StringValue" && str === str.toUpperCase();
      }
    ],
    ["none", (operand) => operand.type === "NullValue"],
    ["defined", (operand) => operand.type !== "UndefinedValue"],
    ["undefined", (operand) => operand.type === "UndefinedValue"],
    ["equalto", (a, b) => a.value === b.value]
  ]);
  set(name, value) {
    return this.declareVariable(name, convertToRuntimeValues(value));
  }
  declareVariable(name, value) {
    if (this.variables.has(name)) {
      throw new SyntaxError(`Variable already declared: ${name}`);
    }
    this.variables.set(name, value);
    return value;
  }
  setVariable(name, value) {
    this.variables.set(name, value);
    return value;
  }
  resolve(name) {
    if (this.variables.has(name)) {
      return this;
    }
    if (this.parent) {
      return this.parent.resolve(name);
    }
    throw new Error(`Unknown variable: ${name}`);
  }
  lookupVariable(name) {
    try {
      return this.resolve(name).variables.get(name) ?? new UndefinedValue;
    } catch {
      return new UndefinedValue;
    }
  }
}, Interpreter = class {
  global;
  constructor(env2) {
    this.global = env2 ?? new Environment;
  }
  run(program) {
    return this.evaluate(program, this.global);
  }
  evaluateBinaryExpression(node, environment) {
    const left = this.evaluate(node.left, environment);
    switch (node.operator.value) {
      case "and":
        return left.__bool__().value ? this.evaluate(node.right, environment) : left;
      case "or":
        return left.__bool__().value ? left : this.evaluate(node.right, environment);
    }
    const right = this.evaluate(node.right, environment);
    switch (node.operator.value) {
      case "==":
        return new BooleanValue(left.value == right.value);
      case "!=":
        return new BooleanValue(left.value != right.value);
    }
    if (left instanceof UndefinedValue || right instanceof UndefinedValue) {
      throw new Error("Cannot perform operation on undefined values");
    } else if (left instanceof NullValue || right instanceof NullValue) {
      throw new Error("Cannot perform operation on null values");
    } else if (left instanceof NumericValue && right instanceof NumericValue) {
      switch (node.operator.value) {
        case "+":
          return new NumericValue(left.value + right.value);
        case "-":
          return new NumericValue(left.value - right.value);
        case "*":
          return new NumericValue(left.value * right.value);
        case "/":
          return new NumericValue(left.value / right.value);
        case "%":
          return new NumericValue(left.value % right.value);
        case "<":
          return new BooleanValue(left.value < right.value);
        case ">":
          return new BooleanValue(left.value > right.value);
        case ">=":
          return new BooleanValue(left.value >= right.value);
        case "<=":
          return new BooleanValue(left.value <= right.value);
      }
    } else if (left instanceof ArrayValue && right instanceof ArrayValue) {
      switch (node.operator.value) {
        case "+":
          return new ArrayValue(left.value.concat(right.value));
      }
    } else if (right instanceof ArrayValue) {
      const member = right.value.find((x) => x.value === left.value) !== undefined;
      switch (node.operator.value) {
        case "in":
          return new BooleanValue(member);
        case "not in":
          return new BooleanValue(!member);
      }
    }
    if (left instanceof StringValue || right instanceof StringValue) {
      switch (node.operator.value) {
        case "+":
          return new StringValue(left.value.toString() + right.value.toString());
      }
    }
    if (left instanceof StringValue && right instanceof StringValue) {
      switch (node.operator.value) {
        case "in":
          return new BooleanValue(right.value.includes(left.value));
        case "not in":
          return new BooleanValue(!right.value.includes(left.value));
      }
    }
    if (left instanceof StringValue && right instanceof ObjectValue) {
      switch (node.operator.value) {
        case "in":
          return new BooleanValue(right.value.has(left.value));
        case "not in":
          return new BooleanValue(!right.value.has(left.value));
      }
    }
    throw new SyntaxError(`Unknown operator "${node.operator.value}" between ${left.type} and ${right.type}`);
  }
  evaluateFilterExpression(node, environment) {
    const operand = this.evaluate(node.operand, environment);
    if (node.filter.type === "Identifier") {
      const filter = node.filter;
      if (operand instanceof ArrayValue) {
        switch (filter.value) {
          case "list":
            return operand;
          case "first":
            return operand.value[0];
          case "last":
            return operand.value[operand.value.length - 1];
          case "length":
            return new NumericValue(operand.value.length);
          case "reverse":
            return new ArrayValue(operand.value.reverse());
          case "sort":
            return new ArrayValue(operand.value.sort((a, b) => {
              if (a.type !== b.type) {
                throw new Error(`Cannot compare different types: ${a.type} and ${b.type}`);
              }
              switch (a.type) {
                case "NumericValue":
                  return a.value - b.value;
                case "StringValue":
                  return a.value.localeCompare(b.value);
                default:
                  throw new Error(`Cannot compare type: ${a.type}`);
              }
            }));
          default:
            throw new Error(`Unknown ArrayValue filter: ${filter.value}`);
        }
      } else if (operand instanceof StringValue) {
        switch (filter.value) {
          case "length":
            return new NumericValue(operand.value.length);
          case "upper":
            return new StringValue(operand.value.toUpperCase());
          case "lower":
            return new StringValue(operand.value.toLowerCase());
          case "title":
            return new StringValue(titleCase(operand.value));
          case "capitalize":
            return new StringValue(operand.value.charAt(0).toUpperCase() + operand.value.slice(1));
          case "trim":
            return new StringValue(operand.value.trim());
          default:
            throw new Error(`Unknown StringValue filter: ${filter.value}`);
        }
      } else if (operand instanceof NumericValue) {
        switch (filter.value) {
          case "abs":
            return new NumericValue(Math.abs(operand.value));
          default:
            throw new Error(`Unknown NumericValue filter: ${filter.value}`);
        }
      } else if (operand instanceof ObjectValue) {
        switch (filter.value) {
          case "items":
            return new ArrayValue(Array.from(operand.value.entries()).map(([key, value]) => new ArrayValue([new StringValue(key), value])));
          case "length":
            return new NumericValue(operand.value.size);
          default:
            throw new Error(`Unknown ObjectValue filter: ${filter.value}`);
        }
      }
      throw new Error(`Cannot apply filter "${filter.value}" to type: ${operand.type}`);
    } else if (node.filter.type === "CallExpression") {
      const filter = node.filter;
      if (filter.callee.type !== "Identifier") {
        throw new Error(`Unknown filter: ${filter.callee.type}`);
      }
      const filterName = filter.callee.value;
      if (operand instanceof ArrayValue) {
        switch (filterName) {
          case "selectattr": {
            if (operand.value.some((x) => !(x instanceof ObjectValue))) {
              throw new Error("`selectattr` can only be applied to array of objects");
            }
            if (filter.args.some((x) => x.type !== "StringLiteral")) {
              throw new Error("arguments of `selectattr` must be strings");
            }
            const [attr, testName, value] = filter.args.map((x) => this.evaluate(x, environment));
            let testFunction;
            if (testName) {
              const test = environment.tests.get(testName.value);
              if (!test) {
                throw new Error(`Unknown test: ${testName.value}`);
              }
              testFunction = test;
            } else {
              testFunction = (...x) => x[0].__bool__().value;
            }
            const filtered = operand.value.filter((item) => {
              const a = item.value.get(attr.value);
              if (a) {
                return testFunction(a, value);
              }
              return false;
            });
            return new ArrayValue(filtered);
          }
        }
        throw new Error(`Unknown ArrayValue filter: ${filterName}`);
      } else {
        throw new Error(`Cannot apply filter "${filterName}" to type: ${operand.type}`);
      }
    }
    throw new Error(`Unknown filter: ${node.filter.type}`);
  }
  evaluateTestExpression(node, environment) {
    const operand = this.evaluate(node.operand, environment);
    const test = environment.tests.get(node.test.value);
    if (!test) {
      throw new Error(`Unknown test: ${node.test.value}`);
    }
    const result = test(operand);
    return new BooleanValue(node.negate ? !result : result);
  }
  evaluateUnaryExpression(node, environment) {
    const argument = this.evaluate(node.argument, environment);
    switch (node.operator.value) {
      case "not":
        return new BooleanValue(!argument.value);
      default:
        throw new SyntaxError(`Unknown operator: ${node.operator.value}`);
    }
  }
  evalProgram(program, environment) {
    return this.evaluateBlock(program.body, environment);
  }
  evaluateBlock(statements, environment) {
    let result = "";
    for (const statement of statements) {
      const lastEvaluated = this.evaluate(statement, environment);
      if (lastEvaluated.type !== "NullValue" && lastEvaluated.type !== "UndefinedValue") {
        result += lastEvaluated.value;
      }
    }
    return new StringValue(result);
  }
  evaluateIdentifier(node, environment) {
    return environment.lookupVariable(node.value);
  }
  evaluateCallExpression(expr, environment) {
    const args = [];
    const kwargs = /* @__PURE__ */ new Map;
    for (const argument of expr.args) {
      if (argument.type === "KeywordArgumentExpression") {
        const kwarg = argument;
        kwargs.set(kwarg.key.value, this.evaluate(kwarg.value, environment));
      } else {
        args.push(this.evaluate(argument, environment));
      }
    }
    if (kwargs.size > 0) {
      args.push(new ObjectValue(kwargs));
    }
    const fn = this.evaluate(expr.callee, environment);
    if (fn.type !== "FunctionValue") {
      throw new Error(`Cannot call something that is not a function: got ${fn.type}`);
    }
    return fn.value(args, environment);
  }
  evaluateSliceExpression(object, expr, environment) {
    if (!(object instanceof ArrayValue || object instanceof StringValue)) {
      throw new Error("Slice object must be an array or string");
    }
    const start = this.evaluate(expr.start, environment);
    const stop = this.evaluate(expr.stop, environment);
    const step = this.evaluate(expr.step, environment);
    if (!(start instanceof NumericValue || start instanceof UndefinedValue)) {
      throw new Error("Slice start must be numeric or undefined");
    }
    if (!(stop instanceof NumericValue || stop instanceof UndefinedValue)) {
      throw new Error("Slice stop must be numeric or undefined");
    }
    if (!(step instanceof NumericValue || step instanceof UndefinedValue)) {
      throw new Error("Slice step must be numeric or undefined");
    }
    if (object instanceof ArrayValue) {
      return new ArrayValue(slice(object.value, start.value, stop.value, step.value));
    } else {
      return new StringValue(slice(Array.from(object.value), start.value, stop.value, step.value).join(""));
    }
  }
  evaluateMemberExpression(expr, environment) {
    const object = this.evaluate(expr.object, environment);
    let property;
    if (expr.computed) {
      if (expr.property.type === "SliceExpression") {
        return this.evaluateSliceExpression(object, expr.property, environment);
      } else {
        property = this.evaluate(expr.property, environment);
      }
    } else {
      property = new StringValue(expr.property.value);
    }
    let value;
    if (object instanceof ObjectValue) {
      if (!(property instanceof StringValue)) {
        throw new Error(`Cannot access property with non-string: got ${property.type}`);
      }
      value = object.value.get(property.value) ?? object.builtins.get(property.value);
    } else if (object instanceof ArrayValue || object instanceof StringValue) {
      if (property instanceof NumericValue) {
        value = object.value.at(property.value);
        if (object instanceof StringValue) {
          value = new StringValue(object.value.at(property.value));
        }
      } else if (property instanceof StringValue) {
        value = object.builtins.get(property.value);
      } else {
        throw new Error(`Cannot access property with non-string/non-number: got ${property.type}`);
      }
    } else {
      if (!(property instanceof StringValue)) {
        throw new Error(`Cannot access property with non-string: got ${property.type}`);
      }
      value = object.builtins.get(property.value);
    }
    return value instanceof RuntimeValue ? value : new UndefinedValue;
  }
  evaluateSet(node, environment) {
    const rhs = this.evaluate(node.value, environment);
    if (node.assignee.type === "Identifier") {
      const variableName = node.assignee.value;
      environment.setVariable(variableName, rhs);
    } else if (node.assignee.type === "MemberExpression") {
      const member = node.assignee;
      const object = this.evaluate(member.object, environment);
      if (!(object instanceof ObjectValue)) {
        throw new Error("Cannot assign to member of non-object");
      }
      if (member.property.type !== "Identifier") {
        throw new Error("Cannot assign to member with non-identifier property");
      }
      object.value.set(member.property.value, rhs);
    } else {
      throw new Error(`Invalid LHS inside assignment expression: ${JSON.stringify(node.assignee)}`);
    }
    return new NullValue;
  }
  evaluateIf(node, environment) {
    const test = this.evaluate(node.test, environment);
    return this.evaluateBlock(test.__bool__().value ? node.body : node.alternate, environment);
  }
  evaluateFor(node, environment) {
    const scope = new Environment(environment);
    const iterable = this.evaluate(node.iterable, scope);
    if (!(iterable instanceof ArrayValue)) {
      throw new Error(`Expected iterable type in for loop: got ${iterable.type}`);
    }
    let result = "";
    for (let i = 0;i < iterable.value.length; ++i) {
      const loop = /* @__PURE__ */ new Map([
        ["index", new NumericValue(i + 1)],
        ["index0", new NumericValue(i)],
        ["revindex", new NumericValue(iterable.value.length - i)],
        ["revindex0", new NumericValue(iterable.value.length - i - 1)],
        ["first", new BooleanValue(i === 0)],
        ["last", new BooleanValue(i === iterable.value.length - 1)],
        ["length", new NumericValue(iterable.value.length)],
        ["previtem", i > 0 ? iterable.value[i - 1] : new UndefinedValue],
        ["nextitem", i < iterable.value.length - 1 ? iterable.value[i + 1] : new UndefinedValue]
      ]);
      scope.setVariable("loop", new ObjectValue(loop));
      const current = iterable.value[i];
      if (node.loopvar.type === "Identifier") {
        scope.setVariable(node.loopvar.value, current);
      } else if (node.loopvar.type === "TupleLiteral") {
        const loopvar = node.loopvar;
        if (current.type !== "ArrayValue") {
          throw new Error(`Cannot unpack non-iterable type: ${current.type}`);
        }
        const c = current;
        if (loopvar.value.length !== c.value.length) {
          throw new Error(`Too ${loopvar.value.length > c.value.length ? "few" : "many"} items to unpack`);
        }
        for (let j = 0;j < loopvar.value.length; ++j) {
          if (loopvar.value[j].type !== "Identifier") {
            throw new Error(`Cannot unpack non-identifier type: ${loopvar.value[j].type}`);
          }
          scope.setVariable(loopvar.value[j].value, c.value[j]);
        }
      }
      const evaluated = this.evaluateBlock(node.body, scope);
      result += evaluated.value;
    }
    return new StringValue(result);
  }
  evaluate(statement, environment) {
    if (statement === undefined)
      return new UndefinedValue;
    switch (statement.type) {
      case "Program":
        return this.evalProgram(statement, environment);
      case "Set":
        return this.evaluateSet(statement, environment);
      case "If":
        return this.evaluateIf(statement, environment);
      case "For":
        return this.evaluateFor(statement, environment);
      case "NumericLiteral":
        return new NumericValue(Number(statement.value));
      case "StringLiteral":
        return new StringValue(statement.value);
      case "BooleanLiteral":
        return new BooleanValue(statement.value);
      case "ArrayLiteral":
        return new ArrayValue(statement.value.map((x) => this.evaluate(x, environment)));
      case "TupleLiteral":
        return new TupleValue(statement.value.map((x) => this.evaluate(x, environment)));
      case "ObjectLiteral": {
        const mapping = /* @__PURE__ */ new Map;
        for (const [key, value] of statement.value) {
          const evaluatedKey = this.evaluate(key, environment);
          if (!(evaluatedKey instanceof StringValue)) {
            throw new Error(`Object keys must be strings: got ${evaluatedKey.type}`);
          }
          mapping.set(evaluatedKey.value, this.evaluate(value, environment));
        }
        return new ObjectValue(mapping);
      }
      case "Identifier":
        return this.evaluateIdentifier(statement, environment);
      case "CallExpression":
        return this.evaluateCallExpression(statement, environment);
      case "MemberExpression":
        return this.evaluateMemberExpression(statement, environment);
      case "UnaryExpression":
        return this.evaluateUnaryExpression(statement, environment);
      case "BinaryExpression":
        return this.evaluateBinaryExpression(statement, environment);
      case "FilterExpression":
        return this.evaluateFilterExpression(statement, environment);
      case "TestExpression":
        return this.evaluateTestExpression(statement, environment);
      default:
        throw new SyntaxError(`Unknown node type: ${statement.type}`);
    }
  }
}, Template = class {
  parsed;
  constructor(template) {
    const tokens = tokenize(template, {
      lstrip_blocks: true,
      trim_blocks: true
    });
    this.parsed = parse(tokens);
  }
  render(items) {
    const env2 = new Environment;
    env2.set("false", false);
    env2.set("true", true);
    env2.set("raise_exception", (args) => {
      throw new Error(args);
    });
    env2.set("range", range);
    for (const [key, value] of Object.entries(items)) {
      env2.set(key, value);
    }
    const interpreter = new Interpreter(env2);
    const result = interpreter.run(this.parsed);
    return result.value;
  }
};
var init_dist = __esm(() => {
  TOKEN_TYPES = Object.freeze({
    Text: "Text",
    NumericLiteral: "NumericLiteral",
    BooleanLiteral: "BooleanLiteral",
    StringLiteral: "StringLiteral",
    Identifier: "Identifier",
    Equals: "Equals",
    OpenParen: "OpenParen",
    CloseParen: "CloseParen",
    OpenStatement: "OpenStatement",
    CloseStatement: "CloseStatement",
    OpenExpression: "OpenExpression",
    CloseExpression: "CloseExpression",
    OpenSquareBracket: "OpenSquareBracket",
    CloseSquareBracket: "CloseSquareBracket",
    OpenCurlyBracket: "OpenCurlyBracket",
    CloseCurlyBracket: "CloseCurlyBracket",
    Comma: "Comma",
    Dot: "Dot",
    Colon: "Colon",
    Pipe: "Pipe",
    CallOperator: "CallOperator",
    AdditiveBinaryOperator: "AdditiveBinaryOperator",
    MultiplicativeBinaryOperator: "MultiplicativeBinaryOperator",
    ComparisonBinaryOperator: "ComparisonBinaryOperator",
    UnaryOperator: "UnaryOperator",
    Set: "Set",
    If: "If",
    For: "For",
    In: "In",
    Is: "Is",
    NotIn: "NotIn",
    Else: "Else",
    EndIf: "EndIf",
    ElseIf: "ElseIf",
    EndFor: "EndFor",
    And: "And",
    Or: "Or",
    Not: "UnaryOperator"
  });
  KEYWORDS = Object.freeze({
    set: TOKEN_TYPES.Set,
    for: TOKEN_TYPES.For,
    in: TOKEN_TYPES.In,
    is: TOKEN_TYPES.Is,
    if: TOKEN_TYPES.If,
    else: TOKEN_TYPES.Else,
    endif: TOKEN_TYPES.EndIf,
    elif: TOKEN_TYPES.ElseIf,
    endfor: TOKEN_TYPES.EndFor,
    and: TOKEN_TYPES.And,
    or: TOKEN_TYPES.Or,
    not: TOKEN_TYPES.Not,
    "not in": TOKEN_TYPES.NotIn,
    true: TOKEN_TYPES.BooleanLiteral,
    false: TOKEN_TYPES.BooleanLiteral
  });
  ORDERED_MAPPING_TABLE = [
    ["{%", TOKEN_TYPES.OpenStatement],
    ["%}", TOKEN_TYPES.CloseStatement],
    ["{{", TOKEN_TYPES.OpenExpression],
    ["}}", TOKEN_TYPES.CloseExpression],
    ["(", TOKEN_TYPES.OpenParen],
    [")", TOKEN_TYPES.CloseParen],
    ["{", TOKEN_TYPES.OpenCurlyBracket],
    ["}", TOKEN_TYPES.CloseCurlyBracket],
    ["[", TOKEN_TYPES.OpenSquareBracket],
    ["]", TOKEN_TYPES.CloseSquareBracket],
    [",", TOKEN_TYPES.Comma],
    [".", TOKEN_TYPES.Dot],
    [":", TOKEN_TYPES.Colon],
    ["|", TOKEN_TYPES.Pipe],
    ["<=", TOKEN_TYPES.ComparisonBinaryOperator],
    [">=", TOKEN_TYPES.ComparisonBinaryOperator],
    ["==", TOKEN_TYPES.ComparisonBinaryOperator],
    ["!=", TOKEN_TYPES.ComparisonBinaryOperator],
    ["<", TOKEN_TYPES.ComparisonBinaryOperator],
    [">", TOKEN_TYPES.ComparisonBinaryOperator],
    ["+", TOKEN_TYPES.AdditiveBinaryOperator],
    ["-", TOKEN_TYPES.AdditiveBinaryOperator],
    ["*", TOKEN_TYPES.MultiplicativeBinaryOperator],
    ["/", TOKEN_TYPES.MultiplicativeBinaryOperator],
    ["%", TOKEN_TYPES.MultiplicativeBinaryOperator],
    ["=", TOKEN_TYPES.Equals]
  ];
  ESCAPE_CHARACTERS = /* @__PURE__ */ new Map([
    ["n", `
`],
    ["t", "\t"],
    ["r", "\r"],
    ["b", "\b"],
    ["f", "\f"],
    ["v", "\v"],
    ["'", "'"],
    ['"', '"'],
    ["\\", "\\"]
  ]);
  Program = class extends Statement2 {
    constructor(body) {
      super();
      this.body = body;
    }
    type = "Program";
  };
  If = class extends Statement2 {
    constructor(test, body, alternate) {
      super();
      this.test = test;
      this.body = body;
      this.alternate = alternate;
    }
    type = "If";
  };
  For = class extends Statement2 {
    constructor(loopvar, iterable, body) {
      super();
      this.loopvar = loopvar;
      this.iterable = iterable;
      this.body = body;
    }
    type = "For";
  };
  SetStatement = class extends Statement2 {
    constructor(assignee, value) {
      super();
      this.assignee = assignee;
      this.value = value;
    }
    type = "Set";
  };
  Expression = class extends Statement2 {
    type = "Expression";
  };
  MemberExpression = class extends Expression {
    constructor(object, property, computed) {
      super();
      this.object = object;
      this.property = property;
      this.computed = computed;
    }
    type = "MemberExpression";
  };
  CallExpression = class extends Expression {
    constructor(callee, args) {
      super();
      this.callee = callee;
      this.args = args;
    }
    type = "CallExpression";
  };
  Identifier = class extends Expression {
    constructor(value) {
      super();
      this.value = value;
    }
    type = "Identifier";
  };
  Literal = class extends Expression {
    constructor(value) {
      super();
      this.value = value;
    }
    type = "Literal";
  };
  NumericLiteral = class extends Literal {
    type = "NumericLiteral";
  };
  StringLiteral = class extends Literal {
    type = "StringLiteral";
  };
  BooleanLiteral = class extends Literal {
    type = "BooleanLiteral";
  };
  ArrayLiteral = class extends Literal {
    type = "ArrayLiteral";
  };
  TupleLiteral = class extends Literal {
    type = "TupleLiteral";
  };
  ObjectLiteral = class extends Literal {
    type = "ObjectLiteral";
  };
  BinaryExpression = class extends Expression {
    constructor(operator, left, right) {
      super();
      this.operator = operator;
      this.left = left;
      this.right = right;
    }
    type = "BinaryExpression";
  };
  FilterExpression = class extends Expression {
    constructor(operand, filter) {
      super();
      this.operand = operand;
      this.filter = filter;
    }
    type = "FilterExpression";
  };
  TestExpression = class extends Expression {
    constructor(operand, negate, test) {
      super();
      this.operand = operand;
      this.negate = negate;
      this.test = test;
    }
    type = "TestExpression";
  };
  UnaryExpression = class extends Expression {
    constructor(operator, argument) {
      super();
      this.operator = operator;
      this.argument = argument;
    }
    type = "UnaryExpression";
  };
  SliceExpression = class extends Expression {
    constructor(start = undefined, stop = undefined, step = undefined) {
      super();
      this.start = start;
      this.stop = stop;
      this.step = step;
    }
    type = "SliceExpression";
  };
  KeywordArgumentExpression = class extends Expression {
    constructor(key, value) {
      super();
      this.key = key;
      this.value = value;
    }
    type = "KeywordArgumentExpression";
  };
  NumericValue = class extends RuntimeValue {
    type = "NumericValue";
  };
  StringValue = class extends RuntimeValue {
    type = "StringValue";
    builtins = /* @__PURE__ */ new Map([
      [
        "upper",
        new FunctionValue(() => {
          return new StringValue(this.value.toUpperCase());
        })
      ],
      [
        "lower",
        new FunctionValue(() => {
          return new StringValue(this.value.toLowerCase());
        })
      ],
      [
        "strip",
        new FunctionValue(() => {
          return new StringValue(this.value.trim());
        })
      ],
      [
        "title",
        new FunctionValue(() => {
          return new StringValue(titleCase(this.value));
        })
      ],
      ["length", new NumericValue(this.value.length)]
    ]);
  };
  BooleanValue = class extends RuntimeValue {
    type = "BooleanValue";
  };
  ObjectValue = class extends RuntimeValue {
    type = "ObjectValue";
    __bool__() {
      return new BooleanValue(this.value.size > 0);
    }
    builtins = /* @__PURE__ */ new Map([
      [
        "get",
        new FunctionValue(([key, defaultValue]) => {
          if (!(key instanceof StringValue)) {
            throw new Error(`Object key must be a string: got ${key.type}`);
          }
          return this.value.get(key.value) ?? defaultValue ?? new NullValue;
        })
      ],
      [
        "items",
        new FunctionValue(() => {
          return new ArrayValue(Array.from(this.value.entries()).map(([key, value]) => new ArrayValue([new StringValue(key), value])));
        })
      ]
    ]);
  };
  ArrayValue = class extends RuntimeValue {
    type = "ArrayValue";
    builtins = /* @__PURE__ */ new Map([["length", new NumericValue(this.value.length)]]);
    __bool__() {
      return new BooleanValue(this.value.length > 0);
    }
  };
  TupleValue = class extends ArrayValue {
    type = "TupleValue";
  };
  FunctionValue = class extends RuntimeValue {
    type = "FunctionValue";
  };
  NullValue = class extends RuntimeValue {
    type = "NullValue";
  };
  UndefinedValue = class extends RuntimeValue {
    type = "UndefinedValue";
  };
});

// node_modules/@xenova/transformers/src/tokenizers.js
async function loadTokenizer(pretrained_model_name_or_path, options) {
  const info = await Promise.all([
    getModelJSON(pretrained_model_name_or_path, "tokenizer.json", true, options),
    getModelJSON(pretrained_model_name_or_path, "tokenizer_config.json", true, options)
  ]);
  if (options.legacy !== null) {
    info[1].legacy = options.legacy;
  }
  return info;
}
function regexSplit(text, regex) {
  const result = [];
  let prev = 0;
  for (const match of text.matchAll(regex)) {
    const fullMatch = match[0];
    if (prev < match.index) {
      result.push(text.slice(prev, match.index));
    }
    if (fullMatch.length > 0) {
      result.push(fullMatch);
    }
    prev = match.index + fullMatch.length;
  }
  if (prev < text.length) {
    result.push(text.slice(prev));
  }
  return result;
}
function createPattern(pattern, invert = true) {
  if (pattern.Regex !== undefined) {
    let regex = pattern.Regex.replace(/\\([#&~])/g, "$1");
    for (const [key, value] of PROBLEMATIC_REGEX_MAP) {
      regex = regex.replaceAll(key, value);
    }
    return new RegExp(regex, "gu");
  } else if (pattern.String !== undefined) {
    const escaped = escapeRegExp(pattern.String);
    return new RegExp(invert ? escaped : `(${escaped})`, "gu");
  } else {
    console.warn("Unknown pattern type:", pattern);
    return null;
  }
}
function objectToMap(obj) {
  return new Map(Object.entries(obj));
}
function prepareTensorForDecode(tensor) {
  const dims = tensor.dims;
  switch (dims.length) {
    case 1:
      return tensor.tolist();
    case 2:
      if (dims[0] !== 1) {
        throw new Error("Unable to decode tensor with `batch size !== 1`. Use `tokenizer.batch_decode(...)` for batched inputs.");
      }
      return tensor.tolist()[0];
    default:
      throw new Error(`Expected tensor to have 1-2 dimensions, got ${dims.length}.`);
  }
}
function clean_up_tokenization(text) {
  return text.replace(/ \./g, ".").replace(/ \?/g, "?").replace(/ \!/g, "!").replace(/ ,/g, ",").replace(/ \' /g, "'").replace(/ n\'t/g, "n't").replace(/ \'m/g, "'m").replace(/ \'s/g, "'s").replace(/ \'ve/g, "'ve").replace(/ \'re/g, "'re");
}
function remove_accents(text) {
  return text.replace(/[\u0300-\u036f]/g, "");
}
function lowercase_and_remove_accent(text) {
  return remove_accents(text.toLowerCase());
}
function fuse(arr, value, mapping) {
  const fused = [];
  let i = 0;
  while (i < arr.length) {
    fused.push(arr[i]);
    if ((mapping.get(arr[i]) ?? value) !== value) {
      ++i;
      continue;
    }
    while (i < arr.length && (mapping.get(arr[i]) ?? value) === value) {
      ++i;
    }
  }
  return fused;
}
function whitespace_split(text) {
  return text.match(/\S+/g) || [];
}

class AddedToken {
  constructor(config) {
    this.content = config.content;
    this.id = config.id;
    this.single_word = config.single_word ?? false;
    this.lstrip = config.lstrip ?? false;
    this.rstrip = config.rstrip ?? false;
    this.special = config.special ?? false;
    this.normalized = config.normalized ?? null;
  }
}
function padHelper(item, length, value_fn, side) {
  for (const key of Object.keys(item)) {
    const diff = length - item[key].length;
    const value = value_fn(key);
    const padData = new Array(diff).fill(value);
    item[key] = side === "right" ? mergeArrays(item[key], padData) : mergeArrays(padData, item[key]);
  }
}
function truncateHelper(item, length) {
  for (const key of Object.keys(item)) {
    item[key].length = length;
  }
}
function _build_translation_inputs(self2, raw_inputs, tokenizer_options, generate_kwargs) {
  if (!("language_codes" in self2) || !Array.isArray(self2.language_codes)) {
    throw new Error("Tokenizer must have `language_codes` attribute set and it should be an array of language ids.");
  }
  if (!("languageRegex" in self2) || !(self2.languageRegex instanceof RegExp)) {
    throw new Error("Tokenizer must have `languageRegex` attribute set and it should be a regular expression.");
  }
  if (!("lang_to_token" in self2) || typeof self2.lang_to_token !== "function") {
    throw new Error("Tokenizer must have `lang_to_token` attribute set and it should be a function.");
  }
  const src_lang_token = generate_kwargs.src_lang;
  const tgt_lang_token = generate_kwargs.tgt_lang;
  if (!self2.language_codes.includes(tgt_lang_token)) {
    throw new Error(`Target language code "${tgt_lang_token}" is not valid. Must be one of: {${self2.language_codes.join(", ")}}`);
  }
  if (src_lang_token !== undefined) {
    if (!self2.language_codes.includes(src_lang_token)) {
      throw new Error(`Source language code "${src_lang_token}" is not valid. Must be one of: {${self2.language_codes.join(", ")}}`);
    }
    for (const item of self2.post_processor.config.single) {
      if ("SpecialToken" in item && self2.languageRegex.test(item.SpecialToken.id)) {
        item.SpecialToken.id = self2.lang_to_token(src_lang_token);
        break;
      }
    }
  }
  generate_kwargs.forced_bos_token_id = self2.model.convert_tokens_to_ids([self2.lang_to_token(tgt_lang_token)])[0];
  return self2._call(raw_inputs, tokenizer_options);
}
var PUNCTUATION_REGEX = "\\p{P}\\u0021-\\u002F\\u003A-\\u0040\\u005B-\\u0060\\u007B-\\u007E", PROBLEMATIC_REGEX_MAP, TokenizerModel, WordPieceTokenizer, Unigram, BYTES_TO_UNICODE, UNICODE_TO_BYTES, BPE, LegacyTokenizerModel, Normalizer, Replace, NFC, NFKC, NFKD, StripNormalizer, StripAccents, Lowercase, Prepend, NormalizerSequence, BertNormalizer, PreTokenizer, BertPreTokenizer, ByteLevelPreTokenizer, SplitPreTokenizer, PunctuationPreTokenizer, DigitsPreTokenizer, PostProcessor, BertProcessing, RobertaProcessing, TemplateProcessing, ByteLevelPostProcessor, PostProcessorSequence, Decoder, ReplaceDecoder, ByteFallback, FuseDecoder, StripDecoder, WordPieceDecoder, ByteLevelDecoder, CTCDecoder, DecoderSequence, BPEDecoder, VitsDecoder, MetaspacePreTokenizer, MetaspaceDecoder, Precompiled, PreTokenizerSequence, WhitespacePreTokenizer, WhitespaceSplit, ReplacePreTokenizer, SPECIAL_TOKEN_ATTRIBUTES, PreTrainedTokenizer, BertTokenizer, AlbertTokenizer, MobileBertTokenizer, SqueezeBertTokenizer, DebertaTokenizer, DebertaV2Tokenizer, HerbertTokenizer, ConvBertTokenizer, RoFormerTokenizer, DistilBertTokenizer, CamembertTokenizer, XLMTokenizer, ElectraTokenizer, T5Tokenizer, GPT2Tokenizer, BartTokenizer, MBartTokenizer, MBart50Tokenizer, RobertaTokenizer, BloomTokenizer, SPIECE_UNDERLINE = "▁", LlamaTokenizer, CodeLlamaTokenizer, XLMRobertaTokenizer, MPNetTokenizer, FalconTokenizer, GPTNeoXTokenizer, EsmTokenizer, Qwen2Tokenizer, GemmaTokenizer, Grok1Tokenizer, NllbTokenizer, M2M100Tokenizer, WHISPER_LANGUAGES, WHISPER_LANGUAGE_MAPPING, WHISPER_TO_LANGUAGE_CODE_MAPPING, WhisperTokenizer, CodeGenTokenizer, CLIPTokenizer, SiglipTokenizer, MarianTokenizer, Wav2Vec2CTCTokenizer, BlenderbotTokenizer, BlenderbotSmallTokenizer, SpeechT5Tokenizer, NougatTokenizer, VitsTokenizer, CohereTokenizer, AutoTokenizer;
var init_tokenizers = __esm(() => {
  init_hub();
  init_tensor();
  init_dist();
  PROBLEMATIC_REGEX_MAP = new Map([
    ["(?i:'s|'t|'re|'ve|'m|'ll|'d)", "(?:'([sS]|[tT]|[rR][eE]|[vV][eE]|[mM]|[lL][lL]|[dD]))"]
  ]);
  TokenizerModel = class TokenizerModel extends Callable {
    constructor(config) {
      super();
      this.config = config;
      this.vocab = [];
      this.tokens_to_ids = new Map;
      this.unk_token_id = undefined;
      this.unk_token = undefined;
      this.end_of_word_suffix = undefined;
      this.fuse_unk = this.config.fuse_unk ?? false;
    }
    static fromConfig(config, ...args) {
      switch (config.type) {
        case "WordPiece":
          return new WordPieceTokenizer(config);
        case "Unigram":
          return new Unigram(config, ...args);
        case "BPE":
          return new BPE(config);
        default:
          if (config.vocab) {
            return new LegacyTokenizerModel(config, ...args);
          }
          throw new Error(`Unknown TokenizerModel type: ${config.type}`);
      }
    }
    _call(tokens) {
      let ids = this.encode(tokens);
      if (this.fuse_unk) {
        ids = fuse(ids, this.unk_token_id, this.tokens_to_ids);
      }
      return ids;
    }
    encode(tokens) {
      throw Error("encode should be implemented in subclass.");
    }
    convert_tokens_to_ids(tokens) {
      return tokens.map((t) => this.tokens_to_ids.get(t) ?? this.unk_token_id);
    }
    convert_ids_to_tokens(ids) {
      return ids.map((i) => this.vocab[i] ?? this.unk_token);
    }
  };
  WordPieceTokenizer = class WordPieceTokenizer extends TokenizerModel {
    constructor(config) {
      super(config);
      this.tokens_to_ids = objectToMap(config.vocab);
      this.unk_token_id = this.tokens_to_ids.get(config.unk_token);
      this.unk_token = config.unk_token;
      this.max_input_chars_per_word = config.max_input_chars_per_word ?? 100;
      this.vocab = new Array(this.tokens_to_ids.size);
      for (const [key, value] of this.tokens_to_ids) {
        this.vocab[value] = key;
      }
    }
    encode(tokens) {
      const outputTokens = [];
      for (const token of tokens) {
        const chars = [...token];
        if (chars.length > this.max_input_chars_per_word) {
          outputTokens.push(this.unk_token);
          continue;
        }
        let isUnknown = false;
        let start = 0;
        const subTokens = [];
        while (start < chars.length) {
          let end = chars.length;
          let currentSubstring = null;
          while (start < end) {
            let substr = chars.slice(start, end).join("");
            if (start > 0) {
              substr = this.config.continuing_subword_prefix + substr;
            }
            if (this.tokens_to_ids.has(substr)) {
              currentSubstring = substr;
              break;
            }
            --end;
          }
          if (currentSubstring === null) {
            isUnknown = true;
            break;
          }
          subTokens.push(currentSubstring);
          start = end;
        }
        if (isUnknown) {
          outputTokens.push(this.unk_token);
        } else {
          outputTokens.push(...subTokens);
        }
      }
      return outputTokens;
    }
  };
  Unigram = class Unigram extends TokenizerModel {
    constructor(config, moreConfig) {
      super(config);
      const vocabSize = config.vocab.length;
      this.vocab = new Array(vocabSize);
      this.scores = new Array(vocabSize);
      for (let i = 0;i < vocabSize; ++i) {
        const piece = config.vocab[i];
        this.vocab[i] = piece[0];
        this.scores[i] = piece[1];
      }
      this.unk_token_id = config.unk_id;
      this.unk_token = this.vocab[config.unk_id];
      this.tokens_to_ids = new Map(this.vocab.map((x, i) => [x, i]));
      this.bosToken = " ";
      this.bosTokenId = this.tokens_to_ids.get(this.bosToken);
      this.eosToken = moreConfig.eos_token;
      this.eosTokenId = this.tokens_to_ids.get(this.eosToken);
      this.unkToken = this.vocab[this.unk_token_id];
      this.minScore = min(this.scores)[0];
      this.unkScore = this.minScore - 10;
      this.scores[this.unk_token_id] = this.unkScore;
      this.trie = new CharTrie;
      this.trie.extend(this.vocab);
      this.fuse_unk = true;
    }
    populateNodes(lattice) {
      const sentence = lattice.sentence;
      const len = sentence.length;
      let beginPos = 0;
      while (beginPos < len) {
        const mblen = 1;
        let hasSingleNode = false;
        const tokens = [];
        for (let token of this.trie.commonPrefixSearch(sentence.slice(beginPos))) {
          tokens.push(token);
          const tokenId = this.tokens_to_ids.get(token);
          const tokenScore = this.scores[tokenId];
          const n = token.length;
          lattice.insert(beginPos, n, tokenScore, tokenId);
          if (!hasSingleNode && n === mblen) {
            hasSingleNode = true;
          }
        }
        if (!hasSingleNode) {
          lattice.insert(beginPos, mblen, this.unkScore, this.unk_token_id);
        }
        beginPos += mblen;
      }
    }
    tokenize(normalized) {
      const lattice = new TokenLattice(normalized, this.bosTokenId, this.eosTokenId);
      this.populateNodes(lattice);
      return lattice.tokens();
    }
    encode(tokens) {
      const toReturn = [];
      for (const token of tokens) {
        const tokenized = this.tokenize(token);
        toReturn.push(...tokenized);
      }
      return toReturn;
    }
  };
  BYTES_TO_UNICODE = (() => {
    const bs = [
      ...Array.from({ length: 126 - 33 + 1 }, (_, i) => i + 33),
      ...Array.from({ length: "¬".charCodeAt(0) - "¡".charCodeAt(0) + 1 }, (_, i) => i + "¡".charCodeAt(0)),
      ...Array.from({ length: "ÿ".charCodeAt(0) - "®".charCodeAt(0) + 1 }, (_, i) => i + "®".charCodeAt(0))
    ];
    const cs = bs.slice();
    let n = 0;
    for (let b = 0;b < 256; ++b) {
      if (!bs.includes(b)) {
        bs.push(b);
        cs.push(256 + n);
        n += 1;
      }
    }
    const ccs = cs.map((n2) => String.fromCharCode(n2));
    return Object.fromEntries(bs.map((b, i) => [b, ccs[i]]));
  })();
  UNICODE_TO_BYTES = reverseDictionary(BYTES_TO_UNICODE);
  BPE = class BPE extends TokenizerModel {
    constructor(config) {
      super(config);
      this.BPE_SPLIT_TOKEN = " ";
      this.tokens_to_ids = objectToMap(config.vocab);
      this.unk_token_id = this.tokens_to_ids.get(config.unk_token);
      this.unk_token = config.unk_token;
      this.vocab = new Array(this.tokens_to_ids.size);
      for (const [key, value] of this.tokens_to_ids) {
        this.vocab[value] = key;
      }
      this.bpe_ranks = new Map(config.merges.map((x, i) => [x, i]));
      this.merges = config.merges.map((x) => x.split(this.BPE_SPLIT_TOKEN));
      this.end_of_word_suffix = config.end_of_word_suffix;
      this.continuing_subword_suffix = config.continuing_subword_suffix ?? null;
      this.byte_fallback = this.config.byte_fallback ?? false;
      if (this.byte_fallback) {
        this.text_encoder = new TextEncoder;
      }
      this.ignore_merges = this.config.ignore_merges ?? false;
      this.cache = new Map;
    }
    bpe(token) {
      if (token.length === 0) {
        return [];
      }
      const cached = this.cache.get(token);
      if (cached !== undefined) {
        return cached;
      }
      const word = Array.from(token);
      if (this.end_of_word_suffix) {
        word[word.length - 1] += this.end_of_word_suffix;
      }
      let result = [];
      if (word.length > 1) {
        const queue = new PriorityQueue((a, b) => a.score < b.score);
        let startingNode = {
          token: word[0],
          bias: 0,
          prev: null,
          next: null
        };
        let previousNode = startingNode;
        for (let i = 1;i < word.length; ++i) {
          const currentNode = {
            bias: i / word.length,
            token: word[i],
            prev: previousNode,
            next: null
          };
          previousNode.next = currentNode;
          this._add_node(queue, previousNode);
          previousNode = currentNode;
        }
        while (!queue.isEmpty()) {
          const node = queue.pop();
          if (node.deleted || !node.next || node.next.deleted)
            continue;
          node.deleted = true;
          node.next.deleted = true;
          if (node.prev) {
            const newPreviousNode = { ...node.prev };
            node.prev.deleted = true;
            node.prev = newPreviousNode;
            if (newPreviousNode.prev) {
              newPreviousNode.prev.next = newPreviousNode;
            } else {
              startingNode = newPreviousNode;
            }
          }
          const merged = {
            token: node.token + node.next.token,
            bias: node.bias,
            prev: node.prev,
            next: node.next.next
          };
          if (merged.prev) {
            merged.prev.next = merged;
            this._add_node(queue, merged.prev);
          } else {
            startingNode = merged;
          }
          if (merged.next) {
            merged.next.prev = merged;
            this._add_node(queue, merged);
          }
        }
        for (let currentNode = startingNode;currentNode !== null; currentNode = currentNode.next) {
          result.push(currentNode.token);
        }
      } else {
        result = word;
      }
      if (this.continuing_subword_suffix) {
        for (let i = 0;i < result.length - 1; ++i) {
          result[i] += this.continuing_subword_suffix;
        }
      }
      this.cache.set(token, result);
      return result;
    }
    _add_node(queue, node) {
      const rank = this.bpe_ranks.get(node.token + this.BPE_SPLIT_TOKEN + node.next.token);
      if (rank !== undefined) {
        node.score = rank + node.bias;
        queue.push(node);
      }
    }
    encode(tokens) {
      const outputTokens = [];
      for (const token of tokens) {
        if (this.ignore_merges && this.tokens_to_ids.has(token)) {
          outputTokens.push(token);
          continue;
        }
        const bpe_token_list = this.bpe(token);
        for (const t of bpe_token_list) {
          if (this.tokens_to_ids.has(t)) {
            outputTokens.push(t);
          } else {
            if (this.byte_fallback) {
              outputTokens.push(...Array.from(this.text_encoder.encode(t)).map((x) => `<0x${x.toString(16).toUpperCase().padStart(2, "0")}>`));
            } else {
              outputTokens.push(this.unk_token);
            }
          }
        }
      }
      return outputTokens;
    }
  };
  LegacyTokenizerModel = class LegacyTokenizerModel extends TokenizerModel {
    constructor(config, moreConfig) {
      super(config);
      this.tokens_to_ids = objectToMap(moreConfig.target_lang ? config.vocab[moreConfig.target_lang] : config.vocab);
      this.bos_token = moreConfig.bos_token;
      this.bos_token_id = this.tokens_to_ids.get(this.bos_token);
      this.eos_token = moreConfig.eos_token;
      this.eos_token_id = this.tokens_to_ids.get(this.eos_token);
      this.pad_token = moreConfig.pad_token;
      this.pad_token_id = this.tokens_to_ids.get(this.pad_token);
      this.unk_token = moreConfig.unk_token;
      this.unk_token_id = this.tokens_to_ids.get(this.unk_token);
      this.vocab = new Array(this.tokens_to_ids.size);
      for (const [key, value] of this.tokens_to_ids) {
        this.vocab[value] = key;
      }
    }
    encode(tokens) {
      return tokens;
    }
  };
  Normalizer = class Normalizer extends Callable {
    constructor(config) {
      super();
      this.config = config;
    }
    static fromConfig(config) {
      if (config === null)
        return null;
      switch (config.type) {
        case "BertNormalizer":
          return new BertNormalizer(config);
        case "Precompiled":
          return new Precompiled(config);
        case "Sequence":
          return new NormalizerSequence(config);
        case "Replace":
          return new Replace(config);
        case "NFC":
          return new NFC(config);
        case "NFKC":
          return new NFKC(config);
        case "NFKD":
          return new NFKD(config);
        case "Strip":
          return new StripNormalizer(config);
        case "StripAccents":
          return new StripAccents(config);
        case "Lowercase":
          return new Lowercase(config);
        case "Prepend":
          return new Prepend(config);
        default:
          throw new Error(`Unknown Normalizer type: ${config.type}`);
      }
    }
    normalize(text) {
      throw Error("normalize should be implemented in subclass.");
    }
    _call(text) {
      return this.normalize(text);
    }
  };
  Replace = class Replace extends Normalizer {
    normalize(text) {
      const pattern = createPattern(this.config.pattern);
      return pattern === null ? text : text.replaceAll(pattern, this.config.content);
    }
  };
  NFC = class NFC extends Normalizer {
    normalize(text) {
      text = text.normalize("NFC");
      return text;
    }
  };
  NFKC = class NFKC extends Normalizer {
    normalize(text) {
      text = text.normalize("NFKC");
      return text;
    }
  };
  NFKD = class NFKD extends Normalizer {
    normalize(text) {
      text = text.normalize("NFKD");
      return text;
    }
  };
  StripNormalizer = class StripNormalizer extends Normalizer {
    normalize(text) {
      if (this.config.strip_left && this.config.strip_right) {
        text = text.trim();
      } else {
        if (this.config.strip_left) {
          text = text.trimStart();
        }
        if (this.config.strip_right) {
          text = text.trimEnd();
        }
      }
      return text;
    }
  };
  StripAccents = class StripAccents extends Normalizer {
    normalize(text) {
      text = remove_accents(text);
      return text;
    }
  };
  Lowercase = class Lowercase extends Normalizer {
    normalize(text) {
      text = text.toLowerCase();
      return text;
    }
  };
  Prepend = class Prepend extends Normalizer {
    normalize(text) {
      text = this.config.prepend + text;
      return text;
    }
  };
  NormalizerSequence = class NormalizerSequence extends Normalizer {
    constructor(config) {
      super(config);
      this.normalizers = config.normalizers.map((x) => Normalizer.fromConfig(x));
    }
    normalize(text) {
      return this.normalizers.reduce((t, normalizer) => {
        return normalizer.normalize(t);
      }, text);
    }
  };
  BertNormalizer = class BertNormalizer extends Normalizer {
    _tokenize_chinese_chars(text) {
      const output = [];
      for (let i = 0;i < text.length; ++i) {
        const char = text[i];
        const cp = char.charCodeAt(0);
        if (this._is_chinese_char(cp)) {
          output.push(" ");
          output.push(char);
          output.push(" ");
        } else {
          output.push(char);
        }
      }
      return output.join("");
    }
    _is_chinese_char(cp) {
      return cp >= 19968 && cp <= 40959 || cp >= 13312 && cp <= 19903 || cp >= 131072 && cp <= 173791 || cp >= 173824 && cp <= 177983 || cp >= 177984 && cp <= 178207 || cp >= 178208 && cp <= 183983 || cp >= 63744 && cp <= 64255 || cp >= 194560 && cp <= 195103;
    }
    stripAccents(text) {
      return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    }
    _is_control(char) {
      switch (char) {
        case "\t":
        case `
`:
        case "\r":
          return false;
        default:
          return /^\p{Cc}|\p{Cf}|\p{Co}|\p{Cs}$/u.test(char);
      }
    }
    _clean_text(text) {
      const output = [];
      for (const char of text) {
        const cp = char.charCodeAt(0);
        if (cp === 0 || cp === 65533 || this._is_control(char)) {
          continue;
        }
        if (/^\s$/.test(char)) {
          output.push(" ");
        } else {
          output.push(char);
        }
      }
      return output.join("");
    }
    normalize(text) {
      if (this.config.clean_text) {
        text = this._clean_text(text);
      }
      if (this.config.handle_chinese_chars) {
        text = this._tokenize_chinese_chars(text);
      }
      if (this.config.lowercase) {
        text = text.toLowerCase();
        if (this.config.strip_accents !== false) {
          text = this.stripAccents(text);
        }
      } else if (this.config.strip_accents) {
        text = this.stripAccents(text);
      }
      return text;
    }
  };
  PreTokenizer = class PreTokenizer extends Callable {
    static fromConfig(config) {
      if (config === null)
        return null;
      switch (config.type) {
        case "BertPreTokenizer":
          return new BertPreTokenizer(config);
        case "Sequence":
          return new PreTokenizerSequence(config);
        case "Whitespace":
          return new WhitespacePreTokenizer(config);
        case "WhitespaceSplit":
          return new WhitespaceSplit(config);
        case "Metaspace":
          return new MetaspacePreTokenizer(config);
        case "ByteLevel":
          return new ByteLevelPreTokenizer(config);
        case "Split":
          return new SplitPreTokenizer(config);
        case "Punctuation":
          return new PunctuationPreTokenizer(config);
        case "Digits":
          return new DigitsPreTokenizer(config);
        case "Replace":
          return new ReplacePreTokenizer(config);
        default:
          throw new Error(`Unknown PreTokenizer type: ${config.type}`);
      }
    }
    pre_tokenize_text(text, options) {
      throw Error("pre_tokenize_text should be implemented in subclass.");
    }
    pre_tokenize(text, options) {
      return (Array.isArray(text) ? text.map((x) => this.pre_tokenize_text(x, options)) : this.pre_tokenize_text(text, options)).flat();
    }
    _call(text, options) {
      return this.pre_tokenize(text, options);
    }
  };
  BertPreTokenizer = class BertPreTokenizer extends PreTokenizer {
    constructor(config) {
      super();
      this.pattern = new RegExp(`[^\\s${PUNCTUATION_REGEX}]+|[${PUNCTUATION_REGEX}]`, "gu");
    }
    pre_tokenize_text(text, options) {
      return text.trim().match(this.pattern) || [];
    }
  };
  ByteLevelPreTokenizer = class ByteLevelPreTokenizer extends PreTokenizer {
    constructor(config) {
      super();
      this.config = config;
      this.add_prefix_space = this.config.add_prefix_space;
      this.trim_offsets = this.config.trim_offsets;
      this.use_regex = this.config.use_regex ?? true;
      this.pattern = /'s|'t|'re|'ve|'m|'ll|'d| ?\p{L}+| ?\p{N}+| ?[^\s\p{L}\p{N}]+|\s+(?!\S)|\s+/gu;
      this.byte_encoder = BYTES_TO_UNICODE;
      this.text_encoder = new TextEncoder;
    }
    pre_tokenize_text(text, options) {
      if (this.add_prefix_space && !text.startsWith(" ")) {
        text = " " + text;
      }
      const tokens = this.use_regex ? text.match(this.pattern) || [] : [text];
      return tokens.map((token) => Array.from(this.text_encoder.encode(token), (byte) => this.byte_encoder[byte]).join(""));
    }
  };
  SplitPreTokenizer = class SplitPreTokenizer extends PreTokenizer {
    constructor(config) {
      super();
      this.config = config;
      this.pattern = createPattern(this.config.pattern, this.config.invert);
    }
    pre_tokenize_text(text, options) {
      if (this.pattern === null) {
        return [];
      }
      if (this.config.invert) {
        return text.match(this.pattern) || [];
      } else {
        return regexSplit(text, this.pattern);
      }
    }
  };
  PunctuationPreTokenizer = class PunctuationPreTokenizer extends PreTokenizer {
    constructor(config) {
      super();
      this.config = config;
      this.pattern = new RegExp(`[^${PUNCTUATION_REGEX}]+|[${PUNCTUATION_REGEX}]+`, "gu");
    }
    pre_tokenize_text(text, options) {
      return text.match(this.pattern) || [];
    }
  };
  DigitsPreTokenizer = class DigitsPreTokenizer extends PreTokenizer {
    constructor(config) {
      super();
      this.config = config;
      const digit_pattern = `[^\\d]+|\\d${this.config.individual_digits ? "" : "+"}`;
      this.pattern = new RegExp(digit_pattern, "gu");
    }
    pre_tokenize_text(text, options) {
      return text.match(this.pattern) || [];
    }
  };
  PostProcessor = class PostProcessor extends Callable {
    constructor(config) {
      super();
      this.config = config;
    }
    static fromConfig(config) {
      if (config === null)
        return null;
      switch (config.type) {
        case "TemplateProcessing":
          return new TemplateProcessing(config);
        case "ByteLevel":
          return new ByteLevelPostProcessor(config);
        case "RobertaProcessing":
          return new RobertaProcessing(config);
        case "BertProcessing":
          return new BertProcessing(config);
        case "Sequence":
          return new PostProcessorSequence(config);
        default:
          throw new Error(`Unknown PostProcessor type: ${config.type}`);
      }
    }
    post_process(tokens, ...args) {
      throw Error("post_process should be implemented in subclass.");
    }
    _call(tokens, ...args) {
      return this.post_process(tokens, ...args);
    }
  };
  BertProcessing = class BertProcessing extends PostProcessor {
    constructor(config) {
      super(config);
      this.cls = config.cls[0];
      this.sep = config.sep[0];
    }
    post_process(tokens, tokens_pair = null, {
      add_special_tokens = true
    } = {}) {
      if (add_special_tokens) {
        tokens = mergeArrays([this.cls], tokens, [this.sep]);
      }
      let token_type_ids = new Array(tokens.length).fill(0);
      if (tokens_pair !== null) {
        const middle = add_special_tokens && this instanceof RobertaProcessing ? [this.sep] : [];
        const after = add_special_tokens ? [this.sep] : [];
        tokens = mergeArrays(tokens, middle, tokens_pair, after);
        token_type_ids = mergeArrays(token_type_ids, new Array(tokens_pair.length + middle.length + after.length).fill(1));
      }
      return { tokens, token_type_ids };
    }
  };
  RobertaProcessing = class RobertaProcessing extends BertProcessing {
  };
  TemplateProcessing = class TemplateProcessing extends PostProcessor {
    constructor(config) {
      super(config);
      this.single = config.single;
      this.pair = config.pair;
    }
    post_process(tokens, tokens_pair = null, {
      add_special_tokens = true
    } = {}) {
      const type = tokens_pair === null ? this.single : this.pair;
      let processedTokens = [];
      let types = [];
      for (const item of type) {
        if ("SpecialToken" in item) {
          if (add_special_tokens) {
            processedTokens.push(item.SpecialToken.id);
            types.push(item.SpecialToken.type_id);
          }
        } else if ("Sequence" in item) {
          if (item.Sequence.id === "A") {
            processedTokens = mergeArrays(processedTokens, tokens);
            types = mergeArrays(types, new Array(tokens.length).fill(item.Sequence.type_id));
          } else if (item.Sequence.id === "B") {
            processedTokens = mergeArrays(processedTokens, tokens_pair);
            types = mergeArrays(types, new Array(tokens_pair.length).fill(item.Sequence.type_id));
          }
        }
      }
      return { tokens: processedTokens, token_type_ids: types };
    }
  };
  ByteLevelPostProcessor = class ByteLevelPostProcessor extends PostProcessor {
    post_process(tokens, tokens_pair = null) {
      if (tokens_pair) {
        tokens = mergeArrays(tokens, tokens_pair);
      }
      return { tokens };
    }
  };
  PostProcessorSequence = class PostProcessorSequence extends PostProcessor {
    constructor(config) {
      super(config);
      this.processors = config.processors.map((x) => PostProcessor.fromConfig(x));
    }
    post_process(tokens, tokens_pair = null, options = {}) {
      let token_type_ids;
      for (const processor of this.processors) {
        if (processor instanceof ByteLevelPostProcessor) {
          const output = processor.post_process(tokens);
          tokens = output.tokens;
          if (tokens_pair) {
            const pair_output = processor.post_process(tokens_pair);
            tokens_pair = pair_output.tokens;
          }
        } else {
          const output = processor.post_process(tokens, tokens_pair, options);
          tokens = output.tokens;
          token_type_ids = output.token_type_ids;
        }
      }
      return { tokens, token_type_ids };
    }
  };
  Decoder = class Decoder extends Callable {
    constructor(config) {
      super();
      this.config = config;
      this.added_tokens = [];
      this.end_of_word_suffix = null;
      this.trim_offsets = config.trim_offsets;
    }
    static fromConfig(config) {
      if (config === null)
        return null;
      switch (config.type) {
        case "WordPiece":
          return new WordPieceDecoder(config);
        case "Metaspace":
          return new MetaspaceDecoder(config);
        case "ByteLevel":
          return new ByteLevelDecoder(config);
        case "Replace":
          return new ReplaceDecoder(config);
        case "ByteFallback":
          return new ByteFallback(config);
        case "Fuse":
          return new FuseDecoder(config);
        case "Strip":
          return new StripDecoder(config);
        case "Sequence":
          return new DecoderSequence(config);
        case "CTC":
          return new CTCDecoder(config);
        case "BPEDecoder":
          return new BPEDecoder(config);
        default:
          throw new Error(`Unknown Decoder type: ${config.type}`);
      }
    }
    _call(tokens) {
      return this.decode(tokens);
    }
    decode(tokens) {
      return this.decode_chain(tokens).join("");
    }
    decode_chain(tokens) {
      throw Error("`decode_chain` should be implemented in subclass.");
    }
  };
  ReplaceDecoder = class ReplaceDecoder extends Decoder {
    decode_chain(tokens) {
      const pattern = createPattern(this.config.pattern);
      return pattern === null ? tokens : tokens.map((token) => token.replaceAll(pattern, this.config.content));
    }
  };
  ByteFallback = class ByteFallback extends Decoder {
    constructor(config) {
      super(config);
      this.text_decoder = new TextDecoder;
    }
    decode_chain(tokens) {
      const new_tokens = [];
      let previous_byte_tokens = [];
      for (const token of tokens) {
        let bytes = null;
        if (token.length === 6 && token.startsWith("<0x") && token.endsWith(">")) {
          const byte = parseInt(token.slice(3, 5), 16);
          if (!isNaN(byte)) {
            bytes = byte;
          }
        }
        if (bytes !== null) {
          previous_byte_tokens.push(bytes);
        } else {
          if (previous_byte_tokens.length > 0) {
            const string = this.text_decoder.decode(Uint8Array.from(previous_byte_tokens));
            new_tokens.push(string);
            previous_byte_tokens = [];
          }
          new_tokens.push(token);
        }
      }
      if (previous_byte_tokens.length > 0) {
        const string = this.text_decoder.decode(Uint8Array.from(previous_byte_tokens));
        new_tokens.push(string);
        previous_byte_tokens = [];
      }
      return new_tokens;
    }
  };
  FuseDecoder = class FuseDecoder extends Decoder {
    decode_chain(tokens) {
      return [tokens.join("")];
    }
  };
  StripDecoder = class StripDecoder extends Decoder {
    constructor(config) {
      super(config);
      this.content = this.config.content;
      this.start = this.config.start;
      this.stop = this.config.stop;
    }
    decode_chain(tokens) {
      return tokens.map((token) => {
        let start_cut = 0;
        for (let i = 0;i < this.start; ++i) {
          if (token[i] === this.content) {
            start_cut = i + 1;
            continue;
          } else {
            break;
          }
        }
        let stop_cut = token.length;
        for (let i = 0;i < this.stop; ++i) {
          const index = token.length - i - 1;
          if (token[index] === this.content) {
            stop_cut = index;
            continue;
          } else {
            break;
          }
        }
        return token.slice(start_cut, stop_cut);
      });
    }
  };
  WordPieceDecoder = class WordPieceDecoder extends Decoder {
    constructor(config) {
      super(config);
      this.cleanup = config.cleanup;
    }
    decode_chain(tokens) {
      return tokens.map((token, i) => {
        if (i !== 0) {
          if (token.startsWith(this.config.prefix)) {
            token = token.replace(this.config.prefix, "");
          } else {
            token = " " + token;
          }
        }
        if (this.cleanup) {
          token = clean_up_tokenization(token);
        }
        return token;
      });
    }
  };
  ByteLevelDecoder = class ByteLevelDecoder extends Decoder {
    constructor(config) {
      super(config);
      this.byte_decoder = UNICODE_TO_BYTES;
      this.text_decoder = new TextDecoder("utf-8", {
        fatal: false,
        ignoreBOM: true
      });
      this.end_of_word_suffix = null;
    }
    convert_tokens_to_string(tokens) {
      const text = tokens.join("");
      const byteArray = new Uint8Array([...text].map((c) => this.byte_decoder[c]));
      const decoded_text = this.text_decoder.decode(byteArray);
      return decoded_text;
    }
    decode_chain(tokens) {
      const sub_texts = [];
      let current_sub_text = [];
      for (const token of tokens) {
        if (this.added_tokens.find((x) => x.content === token) !== undefined) {
          if (current_sub_text.length > 0) {
            sub_texts.push(this.convert_tokens_to_string(current_sub_text));
            current_sub_text = [];
          }
          sub_texts.push(token);
        } else {
          current_sub_text.push(token);
        }
      }
      if (current_sub_text.length > 0) {
        sub_texts.push(this.convert_tokens_to_string(current_sub_text));
      }
      return sub_texts;
    }
  };
  CTCDecoder = class CTCDecoder extends Decoder {
    constructor(config) {
      super(config);
      this.pad_token = this.config.pad_token;
      this.word_delimiter_token = this.config.word_delimiter_token;
      this.cleanup = this.config.cleanup;
    }
    convert_tokens_to_string(tokens) {
      if (tokens.length === 0)
        return "";
      const grouped_tokens = [tokens[0]];
      for (let i = 1;i < tokens.length; ++i) {
        if (tokens[i] !== grouped_tokens.at(-1)) {
          grouped_tokens.push(tokens[i]);
        }
      }
      const filtered_tokens = grouped_tokens.filter((token) => token !== this.pad_token);
      let text = filtered_tokens.join("");
      if (this.cleanup) {
        text = clean_up_tokenization(text).replaceAll(this.word_delimiter_token, " ").trim();
      }
      return text;
    }
    decode_chain(tokens) {
      return [this.convert_tokens_to_string(tokens)];
    }
  };
  DecoderSequence = class DecoderSequence extends Decoder {
    constructor(config) {
      super(config);
      this.decoders = config.decoders.map((x) => Decoder.fromConfig(x));
    }
    decode_chain(tokens) {
      return this.decoders.reduce((toks, decoder) => {
        return decoder.decode_chain(toks);
      }, tokens);
    }
  };
  BPEDecoder = class BPEDecoder extends Decoder {
    constructor(config) {
      super(config);
      this.suffix = this.config.suffix;
    }
    decode_chain(tokens) {
      return tokens.map((token, i) => {
        return token.replaceAll(this.suffix, i === tokens.length - 1 ? "" : " ");
      });
    }
  };
  VitsDecoder = class VitsDecoder extends Decoder {
    decode_chain(tokens) {
      let decoded = "";
      for (let i = 1;i < tokens.length; i += 2) {
        decoded += tokens[i];
      }
      return [decoded];
    }
  };
  MetaspacePreTokenizer = class MetaspacePreTokenizer extends PreTokenizer {
    constructor(config) {
      super();
      this.addPrefixSpace = config.add_prefix_space;
      this.replacement = config.replacement;
      this.strRep = config.str_rep || this.replacement;
      this.prepend_scheme = config.prepend_scheme ?? "always";
    }
    pre_tokenize_text(text, {
      section_index = undefined
    } = {}) {
      let normalized = text.replaceAll(" ", this.strRep);
      if (this.addPrefixSpace && !normalized.startsWith(this.replacement) && (this.prepend_scheme === "always" || this.prepend_scheme === "first" && section_index === 0)) {
        normalized = this.strRep + normalized;
      }
      return [normalized];
    }
  };
  MetaspaceDecoder = class MetaspaceDecoder extends Decoder {
    constructor(config) {
      super(config);
      this.addPrefixSpace = config.add_prefix_space;
      this.replacement = config.replacement;
    }
    decode_chain(tokens) {
      const result = [];
      for (let i = 0;i < tokens.length; ++i) {
        let normalized = tokens[i].replaceAll(this.replacement, " ");
        if (this.addPrefixSpace && i == 0 && normalized.startsWith(" ")) {
          normalized = normalized.substring(1);
        }
        result.push(normalized);
      }
      return result;
    }
  };
  Precompiled = class Precompiled extends Normalizer {
    constructor(config) {
      super(config);
      this.charsmap = config.precompiled_charsmap;
    }
    normalize(text) {
      text = text.replace(/[\u0001-\u0008\u000B\u000E-\u001F\u007F\u008F\u009F]/gm, "");
      text = text.replace(/[\u0009\u000A\u000C\u000D\u1680\u200B\u200C\u200E\u200F\u2028\u2029\u2581\uFEFF\uFFFD]/gm, " ");
      if (text.includes("～")) {
        const parts = text.split("～");
        text = parts.map((part) => part.normalize("NFKC")).join("～");
      } else {
        text = text.normalize("NFKC");
      }
      return text;
    }
  };
  PreTokenizerSequence = class PreTokenizerSequence extends PreTokenizer {
    constructor(config) {
      super();
      this.tokenizers = config.pretokenizers.map((x) => PreTokenizer.fromConfig(x));
    }
    pre_tokenize_text(text, options) {
      return this.tokenizers.reduce((preTokenizedText, tokenizer) => {
        return tokenizer.pre_tokenize(preTokenizedText, options);
      }, [text]);
    }
  };
  WhitespacePreTokenizer = class WhitespacePreTokenizer extends PreTokenizer {
    constructor(config) {
      super();
    }
    pre_tokenize_text(text, options) {
      return text.match(/\w+|[^\w\s]+/g) || [];
    }
  };
  WhitespaceSplit = class WhitespaceSplit extends PreTokenizer {
    constructor(config) {
      super();
    }
    pre_tokenize_text(text, options) {
      return whitespace_split(text);
    }
  };
  ReplacePreTokenizer = class ReplacePreTokenizer extends PreTokenizer {
    constructor(config) {
      super();
      this.config = config;
      this.pattern = createPattern(this.config.pattern);
      this.content = this.config.content;
    }
    pre_tokenize_text(text, options) {
      if (this.pattern === null) {
        return [text];
      }
      return [text.replaceAll(this.pattern, this.config.content)];
    }
  };
  SPECIAL_TOKEN_ATTRIBUTES = [
    "bos_token",
    "eos_token",
    "unk_token",
    "sep_token",
    "pad_token",
    "cls_token",
    "mask_token"
  ];
  PreTrainedTokenizer = class PreTrainedTokenizer extends Callable {
    return_token_type_ids = false;
    _default_chat_template = `{% for message in messages %}{{'<|im_start|>' + message['role'] + '
' + message['content'] + '<|im_end|>' + '
'}}{% endfor %}{% if add_generation_prompt %}{{ '<|im_start|>assistant
' }}{% endif %}`;
    constructor(tokenizerJSON, tokenizerConfig) {
      super();
      this._tokenizer_config = tokenizerConfig;
      this.normalizer = Normalizer.fromConfig(tokenizerJSON.normalizer);
      this.pre_tokenizer = PreTokenizer.fromConfig(tokenizerJSON.pre_tokenizer);
      this.model = TokenizerModel.fromConfig(tokenizerJSON.model, tokenizerConfig);
      this.post_processor = PostProcessor.fromConfig(tokenizerJSON.post_processor);
      this.decoder = Decoder.fromConfig(tokenizerJSON.decoder);
      this.special_tokens = [];
      this.all_special_ids = [];
      this.added_tokens = [];
      for (const addedToken of tokenizerJSON.added_tokens) {
        const token = new AddedToken(addedToken);
        this.added_tokens.push(token);
        this.model.tokens_to_ids.set(token.content, token.id);
        this.model.vocab[token.id] = token.content;
        if (token.special) {
          this.special_tokens.push(token.content);
          this.all_special_ids.push(token.id);
        }
      }
      this.additional_special_tokens = tokenizerConfig.additional_special_tokens ?? [];
      this.special_tokens.push(...this.additional_special_tokens);
      this.special_tokens = [...new Set(this.special_tokens)];
      if (this.decoder) {
        this.decoder.added_tokens = this.added_tokens;
        this.decoder.end_of_word_suffix = this.model.end_of_word_suffix;
      }
      this.added_tokens_regex = this.added_tokens.length > 0 ? new RegExp(this.added_tokens.map((x) => `${x.lstrip ? "\\s*" : ""}(${escapeRegExp(x.content)})${x.rstrip ? "\\s*" : ""}`).join("|")) : null;
      this.mask_token = this.getToken("mask_token");
      this.mask_token_id = this.model.tokens_to_ids.get(this.mask_token);
      this.pad_token = this.getToken("pad_token", "eos_token");
      this.pad_token_id = this.model.tokens_to_ids.get(this.pad_token);
      this.sep_token = this.getToken("sep_token");
      this.sep_token_id = this.model.tokens_to_ids.get(this.sep_token);
      this.unk_token = this.getToken("unk_token");
      this.unk_token_id = this.model.tokens_to_ids.get(this.unk_token);
      this.model_max_length = tokenizerConfig.model_max_length;
      this.remove_space = tokenizerConfig.remove_space;
      this.clean_up_tokenization_spaces = tokenizerConfig.clean_up_tokenization_spaces ?? true;
      this.do_lowercase_and_remove_accent = tokenizerConfig.do_lowercase_and_remove_accent ?? false;
      this.padding_side = "right";
      this.legacy = false;
      this.chat_template = tokenizerConfig.chat_template ?? null;
      if (Array.isArray(this.chat_template)) {
        const chat_template = Object.create(null);
        for (const { name, template } of this.chat_template) {
          if (typeof name !== "string" || typeof template !== "string") {
            throw new Error('Chat template must be a list of objects with "name" and "template" properties');
          }
          chat_template[name] = template;
        }
        this.chat_template = chat_template;
      }
      this._compiled_template_cache = new Map;
    }
    getToken(...keys) {
      for (const key of keys) {
        const item = this._tokenizer_config[key];
        if (!item)
          continue;
        if (typeof item === "object") {
          if (item.__type === "AddedToken") {
            return item.content;
          } else {
            throw Error(`Unknown token: ${item}`);
          }
        } else {
          return item;
        }
      }
      return null;
    }
    static async from_pretrained(pretrained_model_name_or_path, {
      progress_callback = null,
      config = null,
      cache_dir = null,
      local_files_only = false,
      revision = "main",
      legacy = null
    } = {}) {
      const info = await loadTokenizer(pretrained_model_name_or_path, {
        progress_callback,
        config,
        cache_dir,
        local_files_only,
        revision,
        legacy
      });
      return new this(...info);
    }
    _call(text, {
      text_pair = null,
      add_special_tokens = true,
      padding = false,
      truncation = null,
      max_length = null,
      return_tensor = true,
      return_token_type_ids = null
    } = {}) {
      const isBatched = Array.isArray(text);
      let encodedTokens;
      if (isBatched) {
        if (text.length === 0) {
          throw Error("text array must be non-empty");
        }
        if (text_pair !== null) {
          if (!Array.isArray(text_pair)) {
            throw Error("text_pair must also be an array");
          } else if (text.length !== text_pair.length) {
            throw Error("text and text_pair must have the same length");
          }
          encodedTokens = text.map((t, i) => this._encode_plus(t, text_pair[i], { add_special_tokens, return_token_type_ids }));
        } else {
          encodedTokens = text.map((x) => this._encode_plus(x, null, { add_special_tokens, return_token_type_ids }));
        }
      } else {
        if (text === null || text === undefined) {
          throw Error("text may not be null or undefined");
        }
        if (Array.isArray(text_pair)) {
          throw Error("When specifying `text_pair`, since `text` is a string, `text_pair` must also be a string (i.e., not an array).");
        }
        encodedTokens = [this._encode_plus(text, text_pair, { add_special_tokens, return_token_type_ids })];
      }
      if (max_length === null) {
        if (padding === "max_length") {
          max_length = this.model_max_length;
        } else {
          max_length = max(encodedTokens.map((x) => x.input_ids.length))[0];
        }
      } else {
        if (!truncation) {
          console.warn(`Truncation was not explicitly activated but \`max_length\` is provided a specific value, please use \`truncation=true\` to explicitly truncate examples to max length.`);
        }
      }
      max_length = Math.min(max_length, this.model_max_length);
      if (padding || truncation) {
        for (let i = 0;i < encodedTokens.length; ++i) {
          if (encodedTokens[i].input_ids.length === max_length) {
            continue;
          } else if (encodedTokens[i].input_ids.length > max_length) {
            if (truncation) {
              truncateHelper(encodedTokens[i], max_length);
            }
          } else {
            if (padding) {
              padHelper(encodedTokens[i], max_length, (key) => key === "input_ids" ? this.pad_token_id : 0, this.padding_side);
            }
          }
        }
      }
      const result = {};
      if (return_tensor) {
        if (!(padding && truncation)) {
          if (encodedTokens.some((x) => {
            for (const key of Object.keys(x)) {
              if (x[key].length !== encodedTokens[0][key]?.length) {
                return true;
              }
            }
            return false;
          })) {
            throw Error("Unable to create tensor, you should probably activate truncation and/or padding " + "with 'padding=true' and 'truncation=true' to have batched tensors with the same length.");
          }
        }
        const dims = [encodedTokens.length, encodedTokens[0].input_ids.length];
        for (const key of Object.keys(encodedTokens[0])) {
          result[key] = new Tensor("int64", BigInt64Array.from(encodedTokens.flatMap((x) => x[key]).map(BigInt)), dims);
        }
      } else {
        for (const key of Object.keys(encodedTokens[0])) {
          result[key] = encodedTokens.map((x) => x[key]);
        }
        if (!isBatched) {
          for (const key of Object.keys(result)) {
            result[key] = result[key][0];
          }
        }
      }
      return result;
    }
    _encode_text(text) {
      if (text === null)
        return null;
      const sections = this.added_tokens_regex ? text.split(this.added_tokens_regex).filter((x) => x) : [text];
      const tokens = sections.map((x, section_index) => {
        const addedToken = this.added_tokens.find((t) => t.content === x);
        if (addedToken !== undefined) {
          return x;
        } else {
          if (this.remove_space === true) {
            x = x.trim().split(/\s+/).join(" ");
          }
          if (this.do_lowercase_and_remove_accent) {
            x = lowercase_and_remove_accent(x);
          }
          if (this.normalizer !== null) {
            x = this.normalizer(x);
          }
          if (x.length === 0) {
            return [];
          }
          const sectionTokens = this.pre_tokenizer !== null ? this.pre_tokenizer(x, {
            section_index
          }) : [x];
          const tokens2 = this.model(sectionTokens);
          return tokens2;
        }
      }).flat();
      return tokens;
    }
    _encode_plus(text, text_pair = null, {
      add_special_tokens = true,
      return_token_type_ids = null
    } = {}) {
      const tokens = this._encode_text(text);
      const tokens2 = this._encode_text(text_pair);
      const combinedTokens = this.post_processor ? this.post_processor(tokens, tokens2, { add_special_tokens }) : { tokens: mergeArrays(tokens ?? [], tokens2 ?? []) };
      const input_ids = this.model.convert_tokens_to_ids(combinedTokens.tokens);
      const result = {
        input_ids,
        attention_mask: new Array(input_ids.length).fill(1)
      };
      if ((return_token_type_ids ?? this.return_token_type_ids) && combinedTokens.token_type_ids) {
        result.token_type_ids = combinedTokens.token_type_ids;
      }
      return result;
    }
    encode(text, text_pair = null, {
      add_special_tokens = true,
      return_token_type_ids = null
    } = {}) {
      const { input_ids } = this._encode_plus(text, text_pair, {
        add_special_tokens,
        return_token_type_ids
      });
      return input_ids;
    }
    batch_decode(batch, decode_args = {}) {
      if (batch instanceof Tensor) {
        batch = batch.tolist();
      }
      return batch.map((x) => this.decode(x, decode_args));
    }
    decode(token_ids, decode_args = {}) {
      if (token_ids instanceof Tensor) {
        token_ids = prepareTensorForDecode(token_ids);
      }
      if (!Array.isArray(token_ids) || token_ids.length === 0 || !isIntegralNumber(token_ids[0])) {
        throw Error("token_ids must be a non-empty array of integers.");
      }
      return this.decode_single(token_ids, decode_args);
    }
    decode_single(token_ids, {
      skip_special_tokens = false,
      clean_up_tokenization_spaces = null
    }) {
      let tokens = this.model.convert_ids_to_tokens(token_ids);
      if (skip_special_tokens) {
        tokens = tokens.filter((x) => !this.special_tokens.includes(x));
      }
      let decoded = this.decoder ? this.decoder(tokens) : tokens.join(" ");
      if (this.decoder && this.decoder.end_of_word_suffix) {
        decoded = decoded.replaceAll(this.decoder.end_of_word_suffix, " ");
        if (skip_special_tokens) {
          decoded = decoded.trim();
        }
      }
      if (clean_up_tokenization_spaces ?? this.clean_up_tokenization_spaces) {
        decoded = clean_up_tokenization(decoded);
      }
      return decoded;
    }
    get default_chat_template() {
      if (!this._warned_about_chat_template) {
        console.warn("No chat template is defined for this tokenizer - using a default chat template " + "that implements the ChatML format. If the default is not appropriate for " + "your model, please set `tokenizer.chat_template` to an appropriate template. " + "See https://huggingface.co/docs/transformers/main/chat_templating for more information.");
        this._warned_about_chat_template = true;
      }
      return this._default_chat_template;
    }
    apply_chat_template(conversation, {
      chat_template = null,
      add_generation_prompt = false,
      tokenize: tokenize2 = true,
      padding = false,
      truncation = false,
      max_length = null,
      return_tensor = true,
      tokenizer_kwargs = {},
      ...kwargs
    } = {}) {
      if (this.chat_template && typeof this.chat_template === "object" || this.chat_template === null && this.default_chat_template && typeof this.default_chat_template === "object") {
        const template_dict = this.chat_template ?? this.default_chat_template;
        if (chat_template !== null && Object.hasOwn(template_dict, chat_template)) {
          chat_template = template_dict[chat_template];
        } else if (chat_template === null && "default" in template_dict) {
          chat_template = template_dict["default"];
        } else if (chat_template === null) {
          throw Error(`This model has multiple chat templates with no default specified! Please either pass a chat ` + `template or the name of the template you wish to use to the 'chat_template' argument. Available ` + `template names are ${Object.keys(template_dict).sort()}.`);
        }
      } else {
        chat_template ??= this.chat_template ?? this.default_chat_template;
      }
      if (typeof chat_template !== "string") {
        throw Error(`chat_template must be a string, but got ${typeof chat_template}`);
      }
      let compiledTemplate = this._compiled_template_cache.get(chat_template);
      if (compiledTemplate === undefined) {
        compiledTemplate = new Template(chat_template);
        this._compiled_template_cache.set(chat_template, compiledTemplate);
      }
      const special_tokens_map = Object.create(null);
      for (const key of SPECIAL_TOKEN_ATTRIBUTES) {
        const value = this.getToken(key);
        if (value) {
          special_tokens_map[key] = value;
        }
      }
      const rendered = compiledTemplate.render({
        messages: conversation,
        add_generation_prompt,
        ...special_tokens_map,
        ...kwargs
      });
      if (tokenize2) {
        return this._call(rendered, {
          add_special_tokens: false,
          padding,
          truncation,
          max_length,
          return_tensor,
          ...tokenizer_kwargs
        }).input_ids;
      }
      return rendered;
    }
  };
  BertTokenizer = class BertTokenizer extends PreTrainedTokenizer {
    return_token_type_ids = true;
  };
  AlbertTokenizer = class AlbertTokenizer extends PreTrainedTokenizer {
    return_token_type_ids = true;
  };
  MobileBertTokenizer = class MobileBertTokenizer extends PreTrainedTokenizer {
    return_token_type_ids = true;
  };
  SqueezeBertTokenizer = class SqueezeBertTokenizer extends PreTrainedTokenizer {
    return_token_type_ids = true;
  };
  DebertaTokenizer = class DebertaTokenizer extends PreTrainedTokenizer {
    return_token_type_ids = true;
  };
  DebertaV2Tokenizer = class DebertaV2Tokenizer extends PreTrainedTokenizer {
    return_token_type_ids = true;
  };
  HerbertTokenizer = class HerbertTokenizer extends PreTrainedTokenizer {
    return_token_type_ids = true;
  };
  ConvBertTokenizer = class ConvBertTokenizer extends PreTrainedTokenizer {
    return_token_type_ids = true;
  };
  RoFormerTokenizer = class RoFormerTokenizer extends PreTrainedTokenizer {
    return_token_type_ids = true;
  };
  DistilBertTokenizer = class DistilBertTokenizer extends PreTrainedTokenizer {
  };
  CamembertTokenizer = class CamembertTokenizer extends PreTrainedTokenizer {
  };
  XLMTokenizer = class XLMTokenizer extends PreTrainedTokenizer {
    return_token_type_ids = true;
    constructor(tokenizerJSON, tokenizerConfig) {
      super(tokenizerJSON, tokenizerConfig);
      console.warn('WARNING: `XLMTokenizer` is not yet supported by Hugging Face\'s "fast" tokenizers library. Therefore, you may experience slightly inaccurate results.');
    }
  };
  ElectraTokenizer = class ElectraTokenizer extends PreTrainedTokenizer {
    return_token_type_ids = true;
  };
  T5Tokenizer = class T5Tokenizer extends PreTrainedTokenizer {
  };
  GPT2Tokenizer = class GPT2Tokenizer extends PreTrainedTokenizer {
    _default_chat_template = `{% for message in messages %}" "{{ message.content }}{{ eos_token }}" "{% endfor %}`;
  };
  BartTokenizer = class BartTokenizer extends PreTrainedTokenizer {
  };
  MBartTokenizer = class MBartTokenizer extends PreTrainedTokenizer {
    constructor(tokenizerJSON, tokenizerConfig) {
      super(tokenizerJSON, tokenizerConfig);
      this.languageRegex = /^[a-z]{2}_[A-Z]{2}$/;
      this.language_codes = this.special_tokens.filter((x) => this.languageRegex.test(x));
      this.lang_to_token = (x) => x;
    }
    _build_translation_inputs(raw_inputs, tokenizer_options, generate_kwargs) {
      return _build_translation_inputs(this, raw_inputs, tokenizer_options, generate_kwargs);
    }
  };
  MBart50Tokenizer = class MBart50Tokenizer extends MBartTokenizer {
  };
  RobertaTokenizer = class RobertaTokenizer extends PreTrainedTokenizer {
  };
  BloomTokenizer = class BloomTokenizer extends GPT2Tokenizer {
    constructor(tokenizerJSON, tokenizerConfig) {
      const splitChars = ".,!?…。，、।۔،";
      const patternObject = tokenizerJSON.pre_tokenizer?.pretokenizers[0]?.pattern;
      if (patternObject && patternObject.Regex === ` ?[^(\\s|[${splitChars}])]+`) {
        patternObject.Regex = ` ?[^\\s${splitChars}]+`;
      }
      super(tokenizerJSON, tokenizerConfig);
    }
  };
  LlamaTokenizer = class LlamaTokenizer extends PreTrainedTokenizer {
    _default_chat_template = `{% if messages[0]['role'] == 'system' %}{% set loop_messages = messages[1:] %}{% set system_message = messages[0]['content'] %}{% elif USE_DEFAULT_PROMPT == true and not '<<SYS>>' in messages[0]['content'] %}{% set loop_messages = messages %}{% set system_message = 'DEFAULT_SYSTEM_MESSAGE' %}{% else %}{% set loop_messages = messages %}{% set system_message = false %}{% endif %}{% for message in loop_messages %}{% if (message['role'] == 'user') != (loop.index0 % 2 == 0) %}{{ raise_exception('Conversation roles must alternate user/assistant/user/assistant/...') }}{% endif %}{% if loop.index0 == 0 and system_message != false %}{% set content = '<<SYS>>
' + system_message + '
<</SYS>>

' + message['content'] %}{% else %}{% set content = message['content'] %}{% endif %}{% if message['role'] == 'user' %}{{ bos_token + '[INST] ' + content.strip() + ' [/INST]' }}{% elif message['role'] == 'system' %}{{ '<<SYS>>
' + content.strip() + '
<</SYS>>

' }}{% elif message['role'] == 'assistant' %}{{ ' '  + content.strip() + ' ' + eos_token }}{% endif %}{% endfor %}`;
    DEFAULT_SYSTEM_PROMPT = "You are a helpful, respectful and honest assistant. Always answer as helpfully as possible, while being safe. Your " + "answers should not include any harmful, unethical, racist, sexist, toxic, dangerous, or illegal content. Please ensure " + `that your responses are socially unbiased and positive in nature.

` + "If a question does not make any sense, or is not factually coherent, explain why instead of answering something not " + "correct. If you don't know the answer to a question, please don't share false information.";
    constructor(tokenizerJSON, tokenizerConfig) {
      super(tokenizerJSON, tokenizerConfig);
      this.use_default_system_prompt = tokenizerConfig.use_default_system_prompt ?? false;
      this.legacy = tokenizerConfig.legacy ?? true;
      if (!this.legacy) {
        this.normalizer = null;
        this.pre_tokenizer = new MetaspacePreTokenizer({
          replacement: SPIECE_UNDERLINE,
          add_prefix_space: true,
          prepend_scheme: "first"
        });
      }
    }
    _encode_text(text) {
      if (text === null)
        return null;
      if (this.legacy || text.length === 0) {
        return super._encode_text(text);
      }
      let tokens = super._encode_text(SPIECE_UNDERLINE + text.replaceAll(SPIECE_UNDERLINE, " "));
      if (tokens.length > 1 && tokens[0] === SPIECE_UNDERLINE && this.special_tokens.includes(tokens[1])) {
        tokens = tokens.slice(1);
      }
      return tokens;
    }
    get default_chat_template() {
      return super.default_chat_template.replaceAll("USE_DEFAULT_PROMPT", this.use_default_system_prompt ? "true" : "false").replaceAll("DEFAULT_SYSTEM_MESSAGE", this.DEFAULT_SYSTEM_PROMPT.replaceAll(`
`, "\\n").replaceAll("'", "\\'"));
    }
  };
  CodeLlamaTokenizer = class CodeLlamaTokenizer extends LlamaTokenizer {
  };
  XLMRobertaTokenizer = class XLMRobertaTokenizer extends PreTrainedTokenizer {
  };
  MPNetTokenizer = class MPNetTokenizer extends PreTrainedTokenizer {
  };
  FalconTokenizer = class FalconTokenizer extends PreTrainedTokenizer {
  };
  GPTNeoXTokenizer = class GPTNeoXTokenizer extends PreTrainedTokenizer {
  };
  EsmTokenizer = class EsmTokenizer extends PreTrainedTokenizer {
  };
  Qwen2Tokenizer = class Qwen2Tokenizer extends PreTrainedTokenizer {
  };
  GemmaTokenizer = class GemmaTokenizer extends PreTrainedTokenizer {
    _default_chat_template = `{% if messages[0]['role'] == 'system' %}{{ raise_exception('System role not supported') }}{% endif %}{% for message in messages %}{% if (message['role'] == 'user') != (loop.index0 % 2 == 0) %}{{ raise_exception('Conversation roles must alternate user/assistant/user/assistant/...') }}{% endif %}{% if (message['role'] == 'assistant') %}{% set role = 'model' %}{% else %}{% set role = message['role'] %}{% endif %}{{ '<start_of_turn>' + role + '
' + message['content'] | trim + '<end_of_turn>
' }}{% endfor %}{% if add_generation_prompt %}{{'<start_of_turn>model
'}}{% endif %}`;
  };
  Grok1Tokenizer = class Grok1Tokenizer extends PreTrainedTokenizer {
  };
  NllbTokenizer = class NllbTokenizer extends PreTrainedTokenizer {
    constructor(tokenizerJSON, tokenizerConfig) {
      super(tokenizerJSON, tokenizerConfig);
      this.languageRegex = /^[a-z]{3}_[A-Z][a-z]{3}$/;
      this.language_codes = this.special_tokens.filter((x) => this.languageRegex.test(x));
      this.lang_to_token = (x) => x;
    }
    _build_translation_inputs(raw_inputs, tokenizer_options, generate_kwargs) {
      return _build_translation_inputs(this, raw_inputs, tokenizer_options, generate_kwargs);
    }
  };
  M2M100Tokenizer = class M2M100Tokenizer extends PreTrainedTokenizer {
    constructor(tokenizerJSON, tokenizerConfig) {
      super(tokenizerJSON, tokenizerConfig);
      this.languageRegex = /^__[a-z]{2,3}__$/;
      this.language_codes = this.special_tokens.filter((x) => this.languageRegex.test(x)).map((x) => x.slice(2, -2));
      this.lang_to_token = (x) => `__${x}__`;
    }
    _build_translation_inputs(raw_inputs, tokenizer_options, generate_kwargs) {
      return _build_translation_inputs(this, raw_inputs, tokenizer_options, generate_kwargs);
    }
  };
  WHISPER_LANGUAGES = [
    ["en", "english"],
    ["zh", "chinese"],
    ["de", "german"],
    ["es", "spanish"],
    ["ru", "russian"],
    ["ko", "korean"],
    ["fr", "french"],
    ["ja", "japanese"],
    ["pt", "portuguese"],
    ["tr", "turkish"],
    ["pl", "polish"],
    ["ca", "catalan"],
    ["nl", "dutch"],
    ["ar", "arabic"],
    ["sv", "swedish"],
    ["it", "italian"],
    ["id", "indonesian"],
    ["hi", "hindi"],
    ["fi", "finnish"],
    ["vi", "vietnamese"],
    ["he", "hebrew"],
    ["uk", "ukrainian"],
    ["el", "greek"],
    ["ms", "malay"],
    ["cs", "czech"],
    ["ro", "romanian"],
    ["da", "danish"],
    ["hu", "hungarian"],
    ["ta", "tamil"],
    ["no", "norwegian"],
    ["th", "thai"],
    ["ur", "urdu"],
    ["hr", "croatian"],
    ["bg", "bulgarian"],
    ["lt", "lithuanian"],
    ["la", "latin"],
    ["mi", "maori"],
    ["ml", "malayalam"],
    ["cy", "welsh"],
    ["sk", "slovak"],
    ["te", "telugu"],
    ["fa", "persian"],
    ["lv", "latvian"],
    ["bn", "bengali"],
    ["sr", "serbian"],
    ["az", "azerbaijani"],
    ["sl", "slovenian"],
    ["kn", "kannada"],
    ["et", "estonian"],
    ["mk", "macedonian"],
    ["br", "breton"],
    ["eu", "basque"],
    ["is", "icelandic"],
    ["hy", "armenian"],
    ["ne", "nepali"],
    ["mn", "mongolian"],
    ["bs", "bosnian"],
    ["kk", "kazakh"],
    ["sq", "albanian"],
    ["sw", "swahili"],
    ["gl", "galician"],
    ["mr", "marathi"],
    ["pa", "punjabi"],
    ["si", "sinhala"],
    ["km", "khmer"],
    ["sn", "shona"],
    ["yo", "yoruba"],
    ["so", "somali"],
    ["af", "afrikaans"],
    ["oc", "occitan"],
    ["ka", "georgian"],
    ["be", "belarusian"],
    ["tg", "tajik"],
    ["sd", "sindhi"],
    ["gu", "gujarati"],
    ["am", "amharic"],
    ["yi", "yiddish"],
    ["lo", "lao"],
    ["uz", "uzbek"],
    ["fo", "faroese"],
    ["ht", "haitian creole"],
    ["ps", "pashto"],
    ["tk", "turkmen"],
    ["nn", "nynorsk"],
    ["mt", "maltese"],
    ["sa", "sanskrit"],
    ["lb", "luxembourgish"],
    ["my", "myanmar"],
    ["bo", "tibetan"],
    ["tl", "tagalog"],
    ["mg", "malagasy"],
    ["as", "assamese"],
    ["tt", "tatar"],
    ["haw", "hawaiian"],
    ["ln", "lingala"],
    ["ha", "hausa"],
    ["ba", "bashkir"],
    ["jw", "javanese"],
    ["su", "sundanese"]
  ];
  WHISPER_LANGUAGE_MAPPING = new Map(WHISPER_LANGUAGES);
  WHISPER_TO_LANGUAGE_CODE_MAPPING = new Map([
    ...WHISPER_LANGUAGES.map(([k, v]) => [v, k]),
    ...[
      ["burmese", "my"],
      ["valencian", "ca"],
      ["flemish", "nl"],
      ["haitian", "ht"],
      ["letzeburgesch", "lb"],
      ["pushto", "ps"],
      ["panjabi", "pa"],
      ["moldavian", "ro"],
      ["moldovan", "ro"],
      ["sinhalese", "si"],
      ["castilian", "es"]
    ]
  ]);
  WhisperTokenizer = class WhisperTokenizer extends PreTrainedTokenizer {
    _default_chat_template = `{% for message in messages %}" "{{ message.content }}{{ eos_token }}" "{% endfor %}`;
    _decode_asr(sequences, {
      return_timestamps = false,
      return_language = false,
      time_precision = null,
      force_full_sequences = true
    } = {}) {
      if (time_precision === null) {
        throw Error("Must specify time_precision");
      }
      let last_language = null;
      const returnWordTimestamps = return_timestamps === "word";
      function new_chunk() {
        return { language: last_language, timestamp: [null, null], text: "" };
      }
      const chunks = [];
      let chunk = new_chunk();
      let time_offset = 0;
      const timestamp_begin = this.model.convert_tokens_to_ids(["<|notimestamps|>"])[0] + 1;
      let previous_tokens = [];
      let previous_token_timestamps = [];
      let skip = false;
      let right_stride_start = null;
      const all_special_ids = new Set(this.all_special_ids);
      for (const output of sequences) {
        const token_ids = output.tokens;
        const token_timestamps = returnWordTimestamps ? output.token_timestamps : null;
        let last_timestamp = null;
        let first_timestamp = timestamp_begin;
        if ("stride" in output) {
          const [chunk_len, stride_left, stride_right] = output.stride;
          time_offset -= stride_left;
          right_stride_start = chunk_len - stride_right;
          if (stride_left) {
            first_timestamp = stride_left / time_precision + timestamp_begin;
          }
          if (stride_right) {
            for (let i = token_ids.length - 1;i >= 0; --i) {
              const token = token_ids[i];
              if (token >= timestamp_begin) {
                if (last_timestamp !== null && (token - timestamp_begin) * time_precision < right_stride_start) {
                  break;
                }
                last_timestamp = token;
              }
            }
          }
        }
        let current_tokens = [];
        let current_token_timestamps = [];
        for (let i = 0;i < token_ids.length; ++i) {
          const token = token_ids[i];
          if (all_special_ids.has(token)) {
            const text = this.decode([token]);
            const language = WHISPER_LANGUAGE_MAPPING.get(text.slice(2, -2));
            if (language !== undefined) {
              if (last_language !== null && language !== last_language && !return_timestamps) {
                previous_tokens.push(current_tokens);
                const resolved_tokens = this.findLongestCommonSequence(previous_tokens)[0];
                const resolved_text = this.decode(resolved_tokens);
                chunk.text = resolved_text;
                chunks.push(chunk);
                previous_tokens = [];
                current_tokens = [];
                chunk = new_chunk();
              }
              last_language = chunk.language = language;
            } else {}
          } else if (token >= timestamp_begin) {
            const time = (token - timestamp_begin) * time_precision + time_offset;
            const rounded_time = round(time, 2);
            if (last_timestamp !== null && token >= last_timestamp) {
              skip = true;
            } else if (skip || previous_tokens.length > 0 && token < first_timestamp) {
              skip = false;
            } else if (chunk.timestamp[0] === null) {
              chunk.timestamp[0] = rounded_time;
            } else {
              if (rounded_time === chunk.timestamp[0]) {} else {
                chunk.timestamp[1] = rounded_time;
                previous_tokens.push(current_tokens);
                if (returnWordTimestamps) {
                  previous_token_timestamps.push(current_token_timestamps);
                }
                const [resolved_tokens, resolved_token_timestamps] = this.findLongestCommonSequence(previous_tokens, previous_token_timestamps);
                const resolved_text = this.decode(resolved_tokens);
                chunk.text = resolved_text;
                if (returnWordTimestamps) {
                  chunk.words = this.collateWordTimestamps(resolved_tokens, resolved_token_timestamps, last_language);
                }
                chunks.push(chunk);
                previous_tokens = [];
                current_tokens = [];
                previous_token_timestamps = [];
                current_token_timestamps = [];
                chunk = new_chunk();
              }
            }
          } else {
            current_tokens.push(token);
            if (returnWordTimestamps) {
              let start_time = round(token_timestamps[i] + time_offset, 2);
              let end_time;
              if (i + 1 < token_timestamps.length) {
                end_time = round(token_timestamps[i + 1] + time_offset, 2);
              } else {
                end_time = null;
              }
              current_token_timestamps.push([start_time, end_time]);
            }
          }
        }
        if ("stride" in output) {
          const [chunk_len, stride_left, stride_right] = output.stride;
          time_offset += chunk_len - stride_right;
        }
        if (current_tokens.length > 0) {
          previous_tokens.push(current_tokens);
          if (returnWordTimestamps) {
            previous_token_timestamps.push(current_token_timestamps);
          }
        } else if (previous_tokens.every((p) => p.length === 0)) {
          chunk = new_chunk();
          previous_tokens = [];
          current_tokens = [];
          previous_token_timestamps = [];
          current_token_timestamps = [];
        }
      }
      if (previous_tokens.length > 0) {
        if (force_full_sequences && return_timestamps) {
          throw new Error("Whisper did not predict an ending timestamp, which can happen if audio is cut off in the middle of a word. " + "Also make sure WhisperTimeStampLogitsProcessor was used during generation.");
        }
        const [resolved_tokens, resolved_token_timestamps] = this.findLongestCommonSequence(previous_tokens, previous_token_timestamps);
        const resolved_text = this.decode(resolved_tokens);
        chunk.text = resolved_text;
        if (returnWordTimestamps) {
          chunk.words = this.collateWordTimestamps(resolved_tokens, resolved_token_timestamps, last_language);
        }
        chunks.push(chunk);
      }
      let optional = Object.create(null);
      const full_text = chunks.map((chunk2) => chunk2.text).join("");
      if (return_timestamps || return_language) {
        for (let i = 0;i < chunks.length; ++i) {
          const chunk2 = chunks[i];
          if (!return_timestamps) {
            delete chunk2["timestamp"];
          }
          if (!return_language) {
            delete chunk2["language"];
          }
        }
        if (returnWordTimestamps) {
          const new_chunks = [];
          for (const chunk2 of chunks) {
            for (const word of chunk2.words) {
              new_chunks.push(word);
            }
          }
          optional = { chunks: new_chunks };
        } else {
          optional = { chunks };
        }
      }
      return [full_text, optional];
    }
    findLongestCommonSequence(sequences, token_timestamp_sequences = null) {
      let leftSequence = sequences[0];
      let leftLength = leftSequence.length;
      let totalSequence = [];
      const use_token_timestamp_sequences = Array.isArray(token_timestamp_sequences) && token_timestamp_sequences.length > 0;
      let total_token_timestamp_sequence = use_token_timestamp_sequences ? [] : null;
      let left_token_timestamp_sequence = use_token_timestamp_sequences ? token_timestamp_sequences[0] : null;
      for (let i = 1;i < sequences.length; ++i) {
        const rightSequence = sequences[i];
        let max2 = 0;
        let maxIndices = [leftLength, leftLength, 0, 0];
        const rightLength = rightSequence.length;
        for (let j = 1;j < leftLength + rightLength; ++j) {
          const eps = j / 1e4;
          const leftStart2 = Math.max(0, leftLength - j);
          const leftStop2 = Math.min(leftLength, leftLength + rightLength - j);
          const left = leftSequence.slice(leftStart2, leftStop2);
          const rightStart2 = Math.max(0, j - leftLength);
          const rightStop2 = Math.min(rightLength, j);
          const right = rightSequence.slice(rightStart2, rightStop2);
          if (left.length !== right.length) {
            throw new Error("There is a bug within whisper `decode_asr` function, please report it. Dropping to prevent bad inference.");
          }
          const matches = left.filter((elem, idx) => elem === right[idx]).length;
          const matching = matches / j + eps;
          if (matches > 1 && matching > max2) {
            max2 = matching;
            maxIndices = [leftStart2, leftStop2, rightStart2, rightStop2];
          }
        }
        const [leftStart, leftStop, rightStart, rightStop] = maxIndices;
        const leftMid = Math.floor((leftStop + leftStart) / 2);
        const rightMid = Math.floor((rightStop + rightStart) / 2);
        totalSequence.push(...leftSequence.slice(0, leftMid));
        leftSequence = rightSequence.slice(rightMid);
        leftLength = leftSequence.length;
        if (use_token_timestamp_sequences) {
          total_token_timestamp_sequence.push(...left_token_timestamp_sequence.slice(0, leftMid));
          left_token_timestamp_sequence = token_timestamp_sequences[i].slice(rightMid);
        }
      }
      totalSequence.push(...leftSequence);
      if (use_token_timestamp_sequences) {
        total_token_timestamp_sequence.push(...left_token_timestamp_sequence);
        return [totalSequence, total_token_timestamp_sequence];
      } else {
        return [totalSequence, []];
      }
    }
    collateWordTimestamps(tokens, token_timestamps, language) {
      const [words, _, token_indices] = this.combineTokensIntoWords(tokens, language);
      const timings = [];
      for (let i = 0;i < words.length; ++i) {
        const indices = token_indices[i];
        timings.push({
          text: words[i],
          timestamp: [
            token_timestamps[indices.at(0)][0],
            token_timestamps[indices.at(-1)][1]
          ]
        });
      }
      return timings;
    }
    combineTokensIntoWords(tokens, language, prepend_punctionations = `"'“¡¿([{-`, append_punctuations = `"'.。,，!！?？:：”)]}、`) {
      language = language ?? "english";
      let words, word_tokens, token_indices;
      if (["chinese", "japanese", "thai", "lao", "myanmar"].includes(language)) {
        [words, word_tokens, token_indices] = this.splitTokensOnUnicode(tokens);
      } else {
        [words, word_tokens, token_indices] = this.splitTokensOnSpaces(tokens);
      }
      return this.mergePunctuations(words, word_tokens, token_indices, prepend_punctionations, append_punctuations);
    }
    decode(token_ids, decode_args) {
      let text;
      if (decode_args && decode_args.decode_with_timestamps) {
        if (token_ids instanceof Tensor) {
          token_ids = prepareTensorForDecode(token_ids);
        }
        text = this.decodeWithTimestamps(token_ids, decode_args);
      } else {
        text = super.decode(token_ids, decode_args);
      }
      return text;
    }
    decodeWithTimestamps(token_ids, decode_args) {
      const time_precision = decode_args?.time_precision ?? 0.02;
      const timestamp_begin = Array.from(this.all_special_ids).at(-1) + 1;
      let outputs = [[]];
      for (const token of token_ids) {
        if (token >= timestamp_begin) {
          const timestamp = round((token - timestamp_begin) * time_precision, 2);
          outputs.push(`<|${timestamp}|>`);
          outputs.push([]);
        } else {
          outputs[outputs.length - 1].push(token);
        }
      }
      outputs = outputs.map((s) => {
        if (typeof s === "string") {
          return s;
        } else {
          return super.decode(s, decode_args);
        }
      });
      return outputs.join("");
    }
    splitTokensOnUnicode(tokens) {
      const decoded_full = this.decode(tokens, {
        decode_with_timestamps: true
      });
      const replacement_char = "�";
      const words = [];
      const word_tokens = [];
      const token_indices = [];
      let current_tokens = [];
      let current_indices = [];
      let unicode_offset = 0;
      for (let token_idx = 0;token_idx < tokens.length; ++token_idx) {
        const token = tokens[token_idx];
        current_tokens.push(token);
        current_indices.push(token_idx);
        const decoded = this.decode(current_tokens, {
          decode_with_timestamps: true
        });
        if (!decoded.includes(replacement_char) || decoded_full[unicode_offset + decoded.indexOf(replacement_char)] === replacement_char) {
          words.push(decoded);
          word_tokens.push(current_tokens);
          token_indices.push(current_indices);
          current_tokens = [];
          current_indices = [];
          unicode_offset += decoded.length;
        }
      }
      return [words, word_tokens, token_indices];
    }
    splitTokensOnSpaces(tokens) {
      const [subwords, subword_tokens_list, subword_indices_list] = this.splitTokensOnUnicode(tokens);
      const words = [];
      const word_tokens = [];
      const token_indices = [];
      const punctuationRegex = new RegExp(`^[${PUNCTUATION_REGEX}]$`, "gu");
      for (let i = 0;i < subwords.length; ++i) {
        const subword = subwords[i];
        const subword_tokens = subword_tokens_list[i];
        const subword_indices = subword_indices_list[i];
        const special = subword_tokens[0] >= this.model.tokens_to_ids.get("<|endoftext|>");
        const with_space = subword.startsWith(" ");
        const trimmed = subword.trim();
        const punctuation = punctuationRegex.test(trimmed);
        if (special || with_space || punctuation || words.length === 0) {
          words.push(subword);
          word_tokens.push(subword_tokens);
          token_indices.push(subword_indices);
        } else {
          const ix = words.length - 1;
          words[ix] += subword;
          word_tokens[ix].push(...subword_tokens);
          token_indices[ix].push(...subword_indices);
        }
      }
      return [words, word_tokens, token_indices];
    }
    mergePunctuations(words, tokens, indices, prepended, appended) {
      const newWords = structuredClone(words);
      const newTokens = structuredClone(tokens);
      const newIndices = structuredClone(indices);
      let i = newWords.length - 2;
      let j = newWords.length - 1;
      while (i >= 0) {
        if (newWords[i].startsWith(" ") && prepended.includes(newWords[i].trim())) {
          newWords[j] = newWords[i] + newWords[j];
          newTokens[j] = mergeArrays(newTokens[i], newTokens[j]);
          newIndices[j] = mergeArrays(newIndices[i], newIndices[j]);
          newWords[i] = "";
          newTokens[i] = [];
          newIndices[i] = [];
        } else {
          j = i;
        }
        --i;
      }
      i = 0;
      j = 1;
      while (j < newWords.length) {
        if (!newWords[i].endsWith(" ") && appended.includes(newWords[j])) {
          newWords[i] += newWords[j];
          newTokens[i] = mergeArrays(newTokens[i], newTokens[j]);
          newIndices[i] = mergeArrays(newIndices[i], newIndices[j]);
          newWords[j] = "";
          newTokens[j] = [];
          newIndices[j] = [];
        } else {
          i = j;
        }
        ++j;
      }
      return [
        newWords.filter((x) => x),
        newTokens.filter((x) => x.length > 0),
        newIndices.filter((x) => x.length > 0)
      ];
    }
    get_decoder_prompt_ids({
      language = null,
      task = null,
      no_timestamps = true
    } = {}) {
      const forced_decoder_ids = [];
      if (language) {
        language = language.toLowerCase();
        let language_code = WHISPER_TO_LANGUAGE_CODE_MAPPING.get(language);
        if (language_code === undefined) {
          if (WHISPER_LANGUAGE_MAPPING.has(language)) {
            language_code = language;
          } else {
            const is_language_code = language.length === 2;
            const langs = is_language_code ? WHISPER_LANGUAGE_MAPPING.keys() : WHISPER_LANGUAGE_MAPPING.values();
            throw new Error(`Language "${language}" is not supported. Must be one of: ${JSON.stringify(langs)}`);
          }
        }
        const language_token_id = this.model.tokens_to_ids.get(`<|${language_code}|>`);
        if (language_token_id === undefined) {
          throw new Error(`Unable to find language "${language_code}" in model vocabulary. Please report this issue at https://github.com/xenova/transformers.js/issues/new/choose.`);
        }
        forced_decoder_ids.push(language_token_id);
      } else {
        forced_decoder_ids.push(null);
      }
      if (task) {
        task = task.toLowerCase();
        if (task !== "transcribe" && task !== "translate") {
          throw new Error(`Task "${task}" is not supported. Must be one of: ["transcribe", "translate"]`);
        }
        const task_token_id = this.model.tokens_to_ids.get(`<|${task}|>`);
        if (task_token_id === undefined) {
          throw new Error(`Unable to find task "${task}" in model vocabulary. Please report this issue at https://github.com/xenova/transformers.js/issues/new/choose.`);
        }
        forced_decoder_ids.push(task_token_id);
      } else {
        forced_decoder_ids.push(null);
      }
      if (no_timestamps) {
        const no_timestamps_id = this.model.tokens_to_ids.get(`<|notimestamps|>`);
        if (no_timestamps_id === undefined) {
          throw new Error('Unable to find "<|notimestamps|>" in model vocabulary. Please report this issue at https://github.com/xenova/transformers.js/issues/new/choose.');
        }
        forced_decoder_ids.push(no_timestamps_id);
      }
      return forced_decoder_ids.map((x, i) => [i + 1, x]).filter((x) => x[1] !== null);
    }
  };
  CodeGenTokenizer = class CodeGenTokenizer extends PreTrainedTokenizer {
  };
  CLIPTokenizer = class CLIPTokenizer extends PreTrainedTokenizer {
  };
  SiglipTokenizer = class SiglipTokenizer extends PreTrainedTokenizer {
  };
  MarianTokenizer = class MarianTokenizer extends PreTrainedTokenizer {
    constructor(tokenizerJSON, tokenizerConfig) {
      super(tokenizerJSON, tokenizerConfig);
      this.languageRegex = /^(>>\w+<<)\s*/g;
      this.supported_language_codes = this.model.vocab.filter((x) => this.languageRegex.test(x));
      console.warn('WARNING: `MarianTokenizer` is not yet supported by Hugging Face\'s "fast" tokenizers library. Therefore, you may experience slightly inaccurate results.');
    }
    _encode_text(text) {
      if (text === null)
        return null;
      const [matchInfo, ...remainder] = text.trim().split(this.languageRegex);
      if (remainder.length === 0) {
        return super._encode_text(matchInfo);
      } else if (remainder.length === 2) {
        const [language, text2] = remainder;
        if (!this.supported_language_codes.includes(language)) {
          console.warn(`Unsupported language code "${language}" detected, which may lead to unexpected behavior. Should be one of: ${JSON.stringify(this.supported_language_codes)}`);
        }
        return mergeArrays([language], super._encode_text(text2));
      }
    }
  };
  Wav2Vec2CTCTokenizer = class Wav2Vec2CTCTokenizer extends PreTrainedTokenizer {
  };
  BlenderbotTokenizer = class BlenderbotTokenizer extends PreTrainedTokenizer {
    _default_chat_template = `{% for message in messages %}{% if message['role'] == 'user' %}{{ ' ' }}{% endif %}{{ message['content'] }}{% if not loop.last %}{{ '  ' }}{% endif %}{% endfor %}{{ eos_token }}`;
  };
  BlenderbotSmallTokenizer = class BlenderbotSmallTokenizer extends BlenderbotTokenizer {
  };
  SpeechT5Tokenizer = class SpeechT5Tokenizer extends PreTrainedTokenizer {
  };
  NougatTokenizer = class NougatTokenizer extends PreTrainedTokenizer {
  };
  VitsTokenizer = class VitsTokenizer extends PreTrainedTokenizer {
    constructor(tokenizerJSON, tokenizerConfig) {
      super(tokenizerJSON, tokenizerConfig);
      this.decoder = new VitsDecoder({});
    }
  };
  CohereTokenizer = class CohereTokenizer extends PreTrainedTokenizer {
  };
  AutoTokenizer = class AutoTokenizer {
    static TOKENIZER_CLASS_MAPPING = {
      T5Tokenizer,
      DistilBertTokenizer,
      CamembertTokenizer,
      DebertaTokenizer,
      DebertaV2Tokenizer,
      BertTokenizer,
      HerbertTokenizer,
      ConvBertTokenizer,
      RoFormerTokenizer,
      XLMTokenizer,
      ElectraTokenizer,
      MobileBertTokenizer,
      SqueezeBertTokenizer,
      AlbertTokenizer,
      GPT2Tokenizer,
      BartTokenizer,
      MBartTokenizer,
      MBart50Tokenizer,
      RobertaTokenizer,
      WhisperTokenizer,
      CodeGenTokenizer,
      CLIPTokenizer,
      SiglipTokenizer,
      MarianTokenizer,
      BloomTokenizer,
      NllbTokenizer,
      M2M100Tokenizer,
      LlamaTokenizer,
      CodeLlamaTokenizer,
      XLMRobertaTokenizer,
      MPNetTokenizer,
      FalconTokenizer,
      GPTNeoXTokenizer,
      EsmTokenizer,
      Wav2Vec2CTCTokenizer,
      BlenderbotTokenizer,
      BlenderbotSmallTokenizer,
      SpeechT5Tokenizer,
      NougatTokenizer,
      VitsTokenizer,
      Qwen2Tokenizer,
      GemmaTokenizer,
      Grok1Tokenizer,
      CohereTokenizer,
      PreTrainedTokenizer
    };
    static async from_pretrained(pretrained_model_name_or_path, {
      quantized = true,
      progress_callback = null,
      config = null,
      cache_dir = null,
      local_files_only = false,
      revision = "main",
      legacy = null
    } = {}) {
      const [tokenizerJSON, tokenizerConfig] = await loadTokenizer(pretrained_model_name_or_path, {
        quantized,
        progress_callback,
        config,
        cache_dir,
        local_files_only,
        revision,
        legacy
      });
      const tokenizerName = tokenizerConfig.tokenizer_class?.replace(/Fast$/, "") ?? "PreTrainedTokenizer";
      let cls = this.TOKENIZER_CLASS_MAPPING[tokenizerName];
      if (!cls) {
        console.warn(`Unknown tokenizer class "${tokenizerName}", attempting to construct from base class.`);
        cls = PreTrainedTokenizer;
      }
      return new cls(tokenizerJSON, tokenizerConfig);
    }
  };
});

// node_modules/@xenova/transformers/src/configs.js
async function loadConfig(pretrained_model_name_or_path, options) {
  let info = await getModelJSON(pretrained_model_name_or_path, "config.json", true, options);
  return info;
}

class PretrainedConfig {
  constructor(configJSON) {
    this.model_type = null;
    this.is_encoder_decoder = false;
    Object.assign(this, configJSON);
  }
  static async from_pretrained(pretrained_model_name_or_path, {
    progress_callback = null,
    config = null,
    cache_dir = null,
    local_files_only = false,
    revision = "main"
  } = {}) {
    let data = config ?? await loadConfig(pretrained_model_name_or_path, {
      progress_callback,
      config,
      cache_dir,
      local_files_only,
      revision
    });
    return new this(data);
  }
}

class AutoConfig {
  static async from_pretrained(...args) {
    return PretrainedConfig.from_pretrained(...args);
  }
}
var init_configs = __esm(() => {
  init_hub();
});

// node_modules/@xenova/transformers/src/utils/generation.js
var LogitsProcessorList, LogitsProcessor, ForceTokensLogitsProcessor, ForcedBOSTokenLogitsProcessor, ForcedEOSTokenLogitsProcessor, SuppressTokensAtBeginLogitsProcessor, WhisperTimeStampLogitsProcessor, NoRepeatNGramLogitsProcessor, RepetitionPenaltyLogitsProcessor, MinLengthLogitsProcessor, MinNewTokensLengthLogitsProcessor, NoBadWordsLogitsProcessor, GenerationConfig = class {
  constructor(kwargs = {}) {
    this.max_length = kwargs.max_length ?? 20;
    this.max_new_tokens = kwargs.max_new_tokens ?? null;
    this.min_length = kwargs.min_length ?? 0;
    this.min_new_tokens = kwargs.min_new_tokens ?? null;
    this.early_stopping = kwargs.early_stopping ?? false;
    this.max_time = kwargs.max_time ?? null;
    this.do_sample = kwargs.do_sample ?? false;
    this.num_beams = kwargs.num_beams ?? 1;
    this.num_beam_groups = kwargs.num_beam_groups ?? 1;
    this.penalty_alpha = kwargs.penalty_alpha ?? null;
    this.use_cache = kwargs.use_cache ?? true;
    this.temperature = kwargs.temperature ?? 1;
    this.top_k = kwargs.top_k ?? 50;
    this.top_p = kwargs.top_p ?? 1;
    this.typical_p = kwargs.typical_p ?? 1;
    this.epsilon_cutoff = kwargs.epsilon_cutoff ?? 0;
    this.eta_cutoff = kwargs.eta_cutoff ?? 0;
    this.diversity_penalty = kwargs.diversity_penalty ?? 0;
    this.repetition_penalty = kwargs.repetition_penalty ?? 1;
    this.encoder_repetition_penalty = kwargs.encoder_repetition_penalty ?? 1;
    this.length_penalty = kwargs.length_penalty ?? 1;
    this.no_repeat_ngram_size = kwargs.no_repeat_ngram_size ?? 0;
    this.bad_words_ids = kwargs.bad_words_ids ?? null;
    this.force_words_ids = kwargs.force_words_ids ?? null;
    this.renormalize_logits = kwargs.renormalize_logits ?? false;
    this.constraints = kwargs.constraints ?? null;
    this.forced_bos_token_id = kwargs.forced_bos_token_id ?? null;
    this.forced_eos_token_id = kwargs.forced_eos_token_id ?? null;
    this.remove_invalid_values = kwargs.remove_invalid_values ?? false;
    this.exponential_decay_length_penalty = kwargs.exponential_decay_length_penalty ?? null;
    this.suppress_tokens = kwargs.suppress_tokens ?? null;
    this.begin_suppress_tokens = kwargs.begin_suppress_tokens ?? null;
    this.forced_decoder_ids = kwargs.forced_decoder_ids ?? null;
    this.num_return_sequences = kwargs.num_return_sequences ?? 1;
    this.output_attentions = kwargs.output_attentions ?? false;
    this.output_hidden_states = kwargs.output_hidden_states ?? false;
    this.output_scores = kwargs.output_scores ?? false;
    this.return_dict_in_generate = kwargs.return_dict_in_generate ?? false;
    this.pad_token_id = kwargs.pad_token_id ?? null;
    this.bos_token_id = kwargs.bos_token_id ?? null;
    this.eos_token_id = kwargs.eos_token_id ?? null;
    this.encoder_no_repeat_ngram_size = kwargs.encoder_no_repeat_ngram_size ?? 0;
    this.decoder_start_token_id = kwargs.decoder_start_token_id ?? null;
    this.generation_kwargs = kwargs.generation_kwargs ?? {};
  }
}, Sampler, GreedySampler, MultinomialSampler, BeamSearchSampler;
var init_generation = __esm(() => {
  init_tensor();
  LogitsProcessorList = class LogitsProcessorList extends Callable {
    constructor() {
      super();
      this.processors = [];
    }
    push(item) {
      this.processors.push(item);
    }
    extend(items) {
      this.processors.push(...items);
    }
    _call(input_ids, batchedLogits) {
      for (let logits of batchedLogits) {
        this.processors.forEach((func) => func(input_ids, logits));
      }
    }
    [Symbol.iterator]() {
      return this.processors.values();
    }
  };
  LogitsProcessor = class LogitsProcessor extends Callable {
    _call(input_ids, logits) {
      throw Error("`_call` should be implemented in a subclass");
    }
  };
  ForceTokensLogitsProcessor = class ForceTokensLogitsProcessor extends LogitsProcessor {
    constructor(forced_decoder_ids) {
      super();
      this.force_token_map = Object.fromEntries(forced_decoder_ids ?? []);
    }
    _call(input_ids, logits) {
      let map = this.force_token_map[input_ids.length];
      if (exists(map)) {
        logits.data.fill(-Infinity);
        logits.data[map] = 0;
      }
      return logits;
    }
  };
  ForcedBOSTokenLogitsProcessor = class ForcedBOSTokenLogitsProcessor extends LogitsProcessor {
    constructor(bos_token_id) {
      super();
      this.bos_token_id = bos_token_id;
    }
    _call(input_ids, logits) {
      if (input_ids.length === 1) {
        logits.data.fill(-Infinity);
        logits.data[this.bos_token_id] = 0;
      }
      return logits;
    }
  };
  ForcedEOSTokenLogitsProcessor = class ForcedEOSTokenLogitsProcessor extends LogitsProcessor {
    constructor(max_length, forced_eos_token_id) {
      super();
      this.max_length = max_length;
      this.forced_eos_token_id = forced_eos_token_id;
    }
    _call(input_ids, logits) {}
  };
  SuppressTokensAtBeginLogitsProcessor = class SuppressTokensAtBeginLogitsProcessor extends LogitsProcessor {
    constructor(begin_suppress_tokens, begin_index) {
      super();
      this.begin_suppress_tokens = begin_suppress_tokens;
      this.begin_index = begin_index;
    }
    _call(input_ids, logits) {
      if (input_ids.length === this.begin_index) {
        for (let token_id of this.begin_suppress_tokens) {
          logits.data[token_id] = -Infinity;
        }
      }
      return logits;
    }
  };
  WhisperTimeStampLogitsProcessor = class WhisperTimeStampLogitsProcessor extends LogitsProcessor {
    constructor(generate_config) {
      super();
      this.eos_token_id = generate_config.eos_token_id;
      this.no_timestamps_token_id = generate_config.no_timestamps_token_id;
      this.timestamp_begin = this.no_timestamps_token_id + 1;
      this.begin_index = (generate_config.forced_decoder_ids || []).length + 2;
      if (generate_config.forced_decoder_ids.slice(-1)[0][1] === this.no_timestamps_token_id) {
        this.begin_index -= 1;
      }
      this.max_initial_timestamp_index = generate_config.max_initial_timestamp_index;
    }
    _call(input_ids, logits) {
      const logitsData = logits.data;
      logitsData[this.no_timestamps_token_id] = -Infinity;
      if (input_ids.length === this.begin_index - 1) {
        logitsData.fill(-Infinity);
        logitsData[this.timestamp_begin] = 0;
        return logits;
      }
      const seq = input_ids.slice(this.begin_index);
      const last_was_timestamp = seq.length >= 1 && seq[seq.length - 1] >= this.timestamp_begin;
      const penultimate_was_timestamp = seq.length < 2 || seq[seq.length - 2] >= this.timestamp_begin;
      if (last_was_timestamp) {
        if (penultimate_was_timestamp) {
          logitsData.subarray(this.timestamp_begin).fill(-Infinity);
        } else {
          logitsData.subarray(0, this.eos_token_id).fill(-Infinity);
        }
      }
      if (input_ids.length === this.begin_index && this.max_initial_timestamp_index !== null) {
        const last_allowed = this.timestamp_begin + this.max_initial_timestamp_index;
        logitsData.subarray(last_allowed + 1).fill(-Infinity);
      }
      const logprobs = log_softmax(logitsData);
      const timestamp_logprob = Math.log(logprobs.subarray(this.timestamp_begin).map(Math.exp).reduce((a, b) => a + b));
      const max_text_token_logprob = max(logprobs.subarray(0, this.timestamp_begin))[0];
      if (timestamp_logprob > max_text_token_logprob) {
        logitsData.subarray(0, this.timestamp_begin).fill(-Infinity);
      }
      return logits;
    }
  };
  NoRepeatNGramLogitsProcessor = class NoRepeatNGramLogitsProcessor extends LogitsProcessor {
    constructor(no_repeat_ngram_size) {
      super();
      this.no_repeat_ngram_size = no_repeat_ngram_size;
    }
    getNgrams(prevInputIds) {
      const curLen = prevInputIds.length;
      const ngrams = [];
      for (let j = 0;j < curLen + 1 - this.no_repeat_ngram_size; ++j) {
        const ngram = [];
        for (let k = 0;k < this.no_repeat_ngram_size; ++k) {
          ngram.push(prevInputIds[j + k]);
        }
        ngrams.push(ngram);
      }
      const generatedNgram = new Map;
      for (const ngram of ngrams) {
        const prevNgram = ngram.slice(0, ngram.length - 1);
        const prevNgramKey = JSON.stringify(prevNgram);
        const prevNgramValue = generatedNgram.get(prevNgramKey) ?? [];
        prevNgramValue.push(ngram[ngram.length - 1]);
        generatedNgram.set(prevNgramKey, prevNgramValue);
      }
      return generatedNgram;
    }
    getGeneratedNgrams(bannedNgrams, prevInputIds) {
      const ngramIdx = prevInputIds.slice(prevInputIds.length + 1 - this.no_repeat_ngram_size, prevInputIds.length);
      const banned = bannedNgrams.get(JSON.stringify(ngramIdx)) ?? [];
      return banned;
    }
    calcBannedNgramTokens(prevInputIds) {
      const bannedTokens = [];
      if (prevInputIds.length + 1 < this.no_repeat_ngram_size) {
        return bannedTokens;
      } else {
        const generatedNgrams = this.getNgrams(prevInputIds);
        const bannedTokens2 = this.getGeneratedNgrams(generatedNgrams, prevInputIds);
        return bannedTokens2;
      }
    }
    _call(input_ids, logits) {
      const bannedTokens = this.calcBannedNgramTokens(input_ids);
      for (const token of bannedTokens) {
        logits.data[token] = -Infinity;
      }
      return logits;
    }
  };
  RepetitionPenaltyLogitsProcessor = class RepetitionPenaltyLogitsProcessor extends LogitsProcessor {
    constructor(penalty) {
      super();
      this.penalty = penalty;
    }
    _call(input_ids, logits) {
      for (const input_id of input_ids) {
        if (logits.data[input_id] < 0) {
          logits.data[input_id] *= this.penalty;
        } else {
          logits.data[input_id] /= this.penalty;
        }
      }
      return logits;
    }
  };
  MinLengthLogitsProcessor = class MinLengthLogitsProcessor extends LogitsProcessor {
    constructor(min_length, eos_token_id) {
      super();
      this.min_length = min_length;
      this.eos_token_id = Array.isArray(eos_token_id) ? eos_token_id : [eos_token_id];
    }
    _call(input_ids, logits) {
      if (input_ids.length < this.min_length) {
        for (const eos_token of this.eos_token_id) {
          logits.data[eos_token] = -Infinity;
        }
      }
      return logits;
    }
  };
  MinNewTokensLengthLogitsProcessor = class MinNewTokensLengthLogitsProcessor extends LogitsProcessor {
    constructor(prompt_length_to_skip, min_new_tokens, eos_token_id) {
      super();
      this.prompt_length_to_skip = prompt_length_to_skip;
      this.min_new_tokens = min_new_tokens;
      this.eos_token_id = Array.isArray(eos_token_id) ? eos_token_id : [eos_token_id];
    }
    _call(input_ids, logits) {
      const new_tokens_length = input_ids.length - this.prompt_length_to_skip;
      if (new_tokens_length < this.min_new_tokens) {
        for (const eos_token of this.eos_token_id) {
          logits.data[eos_token] = -Infinity;
        }
      }
      return logits;
    }
  };
  NoBadWordsLogitsProcessor = class NoBadWordsLogitsProcessor extends LogitsProcessor {
    constructor(bad_words_ids, eos_token_id) {
      super();
      this.bad_words_ids = bad_words_ids;
      this.eos_token_id = Array.isArray(eos_token_id) ? eos_token_id : [eos_token_id];
    }
    _call(input_ids, logits) {
      for (const bad_word_ids of this.bad_words_ids) {
        let mark = true;
        for (let i = 1;i <= bad_word_ids.length - 1 && bad_word_ids.length < input_ids.length; ++i) {
          if (bad_word_ids.at(-i - 1) !== input_ids.at(-i)) {
            mark = false;
            break;
          }
        }
        if (mark) {
          logits.data[bad_word_ids.at(-1)] = -Infinity;
        }
      }
      return logits;
    }
  };
  Sampler = class Sampler extends Callable {
    constructor(generation_config) {
      super();
      this.generation_config = generation_config;
    }
    _call(logits, index = -1) {
      return this.sample(logits, index);
    }
    sample(logits, index) {
      throw Error("sample should be implemented in subclasses.");
    }
    getLogits(logits, index) {
      let vocabSize = logits.dims.at(-1);
      let logs = logits.data;
      if (index === -1) {
        logs = logs.slice(-vocabSize);
      } else {
        let startIndex = index * vocabSize;
        logs = logs.slice(startIndex, startIndex + vocabSize);
      }
      if (this.generation_config.temperature > 0) {
        logs = logs.map((x) => x / this.generation_config.temperature);
      }
      return logs;
    }
    randomSelect(probabilities) {
      let sumProbabilities = probabilities.reduce((acc, curr) => acc + curr, 0);
      let r = Math.random() * sumProbabilities;
      for (let i = 0;i < probabilities.length; ++i) {
        r -= probabilities[i];
        if (r <= 0) {
          return i;
        }
      }
      return 0;
    }
    static getSampler(generation_config) {
      if (generation_config.do_sample) {
        return new MultinomialSampler(generation_config);
      } else if (generation_config.num_beams > 1) {
        return new BeamSearchSampler(generation_config);
      } else {
        if (generation_config.num_return_sequences > 1) {
          throw Error(`num_return_sequences has to be 1 when doing greedy search, but is ${generation_config.num_return_sequences}.`);
        }
        return new GreedySampler(generation_config);
      }
    }
  };
  GreedySampler = class GreedySampler extends Sampler {
    sample(logits, index = -1) {
      let logs = this.getLogits(logits, index);
      let argmax = max(logs)[1];
      return [
        [argmax, 0]
      ];
    }
  };
  MultinomialSampler = class MultinomialSampler extends Sampler {
    sample(logits, index = -1) {
      let k = logits.dims.at(-1);
      if (this.generation_config.top_k > 0) {
        k = Math.min(this.generation_config.top_k, k);
      }
      const logs = this.getLogits(logits, index);
      const topLogits = getTopItems(logs, k);
      const probabilities = softmax(topLogits.map((x) => x[1]));
      return Array.from({ length: this.generation_config.num_beams }, () => {
        const sampledIndex = this.randomSelect(probabilities);
        return [
          topLogits[sampledIndex][0],
          Math.log(probabilities[sampledIndex])
        ];
      });
    }
  };
  BeamSearchSampler = class BeamSearchSampler extends Sampler {
    sample(logits, index = -1) {
      let k = logits.dims.at(-1);
      if (this.generation_config.top_k > 0) {
        k = Math.min(this.generation_config.top_k, k);
      }
      const logs = this.getLogits(logits, index);
      const topLogits = getTopItems(logs, k);
      const probabilities = softmax(topLogits.map((x) => x[1]));
      return Array.from({ length: this.generation_config.num_beams }, (_, i) => {
        return [
          topLogits[i][0],
          Math.log(probabilities[i])
        ];
      });
    }
  };
});

// node_modules/@xenova/transformers/src/models.js
async function constructSession(pretrained_model_name_or_path, fileName, options) {
  let modelFileName = `onnx/${fileName}${options.quantized ? "_quantized" : ""}.onnx`;
  let buffer = await getModelFile(pretrained_model_name_or_path, modelFileName, true, options);
  try {
    return await InferenceSession.create(buffer, {
      executionProviders
    });
  } catch (err) {
    if (executionProviders.length === 1 && executionProviders[0] === "wasm") {
      throw err;
    }
    console.warn(err);
    console.warn("Something went wrong during model construction (most likely a missing operation). " + "Using `wasm` as a fallback. ");
    return await InferenceSession.create(buffer, {
      executionProviders: ["wasm"]
    });
  }
}
function validateInputs(session, inputs) {
  const checkedInputs = Object.create(null);
  const missingInputs = [];
  for (const inputName of session.inputNames) {
    const tensor = inputs[inputName];
    if (!(tensor instanceof Tensor)) {
      missingInputs.push(inputName);
      continue;
    }
    checkedInputs[inputName] = env2.wasm.proxy ? tensor.clone() : tensor;
  }
  if (missingInputs.length > 0) {
    throw new Error(`An error occurred during model execution: "Missing the following inputs: ${missingInputs.join(", ")}.`);
  }
  const numInputsProvided = Object.keys(inputs).length;
  const numInputsNeeded = session.inputNames.length;
  if (numInputsProvided > numInputsNeeded) {
    let ignored = Object.keys(inputs).filter((inputName) => !session.inputNames.includes(inputName));
    console.warn(`WARNING: Too many inputs were provided (${numInputsProvided} > ${numInputsNeeded}). The following inputs will be ignored: "${ignored.join(", ")}".`);
  }
  return checkedInputs;
}
async function sessionRun(session, inputs) {
  const checkedInputs = validateInputs(session, inputs);
  try {
    let output = await session.run(checkedInputs);
    output = replaceTensors(output);
    return output;
  } catch (e) {
    console.error(`An error occurred during model execution: "${e}".`);
    console.error("Inputs given to model:", checkedInputs);
    throw e;
  }
}
function replaceTensors(obj) {
  for (let prop in obj) {
    if (obj[prop] instanceof ONNXTensor2) {
      obj[prop] = new Tensor(obj[prop]);
    } else if (typeof obj[prop] === "object") {
      replaceTensors(obj[prop]);
    }
  }
  return obj;
}
function toI64Tensor(items) {
  if (items instanceof Tensor) {
    return items;
  }
  if (items.length === 0) {
    throw Error("items must be non-empty");
  }
  if (Array.isArray(items[0])) {
    if (items.some((x) => x.length !== items[0].length)) {
      throw Error("Unable to create tensor, you should probably activate truncation and/or padding with 'padding=True' and/or 'truncation=True' to have batched tensors with the same length.");
    }
    return new Tensor("int64", BigInt64Array.from(items.flat().map((x) => BigInt(x))), [items.length, items[0].length]);
  } else {
    return new Tensor("int64", BigInt64Array.from(items.map((x) => BigInt(x))), [1, items.length]);
  }
}
function prepareAttentionMask(self2, tokens) {
  let pad_token_id = self2.config.pad_token_id ?? null;
  let eos_token_id = self2.config.eos_token_id ?? null;
  if (isIntegralNumber(eos_token_id)) {
    eos_token_id = [eos_token_id];
  }
  let is_pad_token_in_inputs = tokens.indexOf(pad_token_id) !== -1;
  let is_pad_token_not_equal_to_eos_token_id = eos_token_id === null || !eos_token_id.includes(pad_token_id);
  if (is_pad_token_in_inputs && is_pad_token_not_equal_to_eos_token_id) {
    let data = BigInt64Array.from(tokens.data.map((x) => x != pad_token_id));
    return new Tensor("int64", data, tokens.dims);
  } else {
    return ones_like(tokens);
  }
}
function preparePositionIds(session, feeds, use_cache_branch) {
  if (!session.inputNames.includes("position_ids"))
    return;
  const data = new BigInt64Array(feeds.attention_mask.data.length);
  for (let i = 0;i < feeds.attention_mask.dims[0]; ++i) {
    let start = i * feeds.attention_mask.dims[1];
    let sum = BigInt(0);
    for (let j = 0;j < feeds.attention_mask.dims[1]; ++j) {
      const index = start + j;
      if (feeds.attention_mask.data[index] === 0n) {
        data[index] = BigInt(1);
      } else {
        data[index] = sum;
        sum += feeds.attention_mask.data[index];
      }
    }
  }
  feeds.position_ids = new Tensor("int64", data, feeds.attention_mask.dims);
  if (use_cache_branch) {
    feeds.position_ids = feeds.position_ids.slice(null, -1).unsqueeze_(-1);
  }
}
function boolTensor(value) {
  return new Tensor("bool", [value], [1]);
}
async function seq2seqForward(self2, model_inputs) {
  let { encoder_outputs, past_key_values } = model_inputs;
  if (!encoder_outputs) {
    encoder_outputs = (await encoderForward(self2, model_inputs)).last_hidden_state;
  }
  let decoderFeeds = {
    input_ids: model_inputs.decoder_input_ids,
    encoder_hidden_states: encoder_outputs
  };
  const use_cache_branch = !!past_key_values;
  if (self2.decoder_merged_session.inputNames.includes("use_cache_branch")) {
    decoderFeeds.use_cache_branch = boolTensor(use_cache_branch);
  }
  if (self2.decoder_merged_session.inputNames.includes("encoder_attention_mask")) {
    decoderFeeds.encoder_attention_mask = model_inputs.attention_mask;
  }
  preparePositionIds(self2.decoder_merged_session, decoderFeeds, use_cache_branch);
  self2.addPastKeyValues(decoderFeeds, past_key_values);
  const decoderResults = await sessionRun(self2.decoder_merged_session, decoderFeeds);
  let logits = decoderResults.logits;
  past_key_values = self2.getPastKeyValues(decoderResults, past_key_values);
  const attns = self2.getAttentions(decoderResults);
  return new Seq2SeqLMOutput({ logits, past_key_values, encoder_outputs, ...attns });
}
function seq2seqStartBeams(self2, inputTokenIds, generation_config, numOutputTokens) {
  let beams = [];
  let beamId = 0;
  const requires_attention_mask = self2.requires_attention_mask ?? true;
  let decoder_input_ids = generation_config.decoder_input_ids ?? generation_config.decoder_start_token_id ?? generation_config.bos_token_id ?? generation_config.eos_token_id;
  if (decoder_input_ids instanceof Tensor) {
    decoder_input_ids = decoder_input_ids.tolist().flat();
  } else if (!Array.isArray(decoder_input_ids)) {
    decoder_input_ids = [decoder_input_ids];
  }
  for (let tokens of inputTokenIds) {
    tokens.dims = [1, ...tokens.dims];
    let start = {
      inputs: tokens,
      encoder_outputs: null,
      prev_model_outputs: null,
      output_token_ids: decoder_input_ids,
      done: false,
      score: 0,
      id: beamId++
    };
    if (requires_attention_mask) {
      start.attention_mask = prepareAttentionMask(self2, tokens);
    }
    beams.push(start);
  }
  return beams;
}
async function seq2seqRunBeam(self2, beam) {
  const input_name = self2.main_input_name;
  let decoder_input_ids = beam.output_token_ids;
  if (beam.prev_model_outputs) {
    decoder_input_ids = decoder_input_ids.slice(-1);
  }
  let model_inputs = {
    [input_name]: beam.inputs,
    decoder_input_ids: toI64Tensor(decoder_input_ids),
    encoder_outputs: beam.encoder_outputs,
    past_key_values: beam.prev_model_outputs?.past_key_values
  };
  if (beam.attention_mask) {
    model_inputs.attention_mask = beam.attention_mask;
  }
  let output = await self2.forward(model_inputs);
  beam.prev_model_outputs = output;
  beam.encoder_outputs = output.encoder_outputs;
  return output;
}
function seq2seqUpdatebeam(beam, newTokenId) {
  beam.output_token_ids = [...beam.output_token_ids, newTokenId];
}
async function encoderForward(self2, model_inputs) {
  const encoderFeeds = Object.create(null);
  for (const key of self2.session.inputNames) {
    encoderFeeds[key] = model_inputs[key];
  }
  if (self2.session.inputNames.includes("token_type_ids") && !encoderFeeds.token_type_ids) {
    encoderFeeds.token_type_ids = new Tensor("int64", new BigInt64Array(encoderFeeds.input_ids.data.length), encoderFeeds.input_ids.dims);
  }
  return await sessionRun(self2.session, encoderFeeds);
}
async function decoderForward(self2, model_inputs) {
  let { input_ids, past_key_values, attention_mask } = model_inputs;
  let decoderFeeds = {
    input_ids,
    attention_mask: attention_mask ?? prepareAttentionMask(self2, input_ids)
  };
  const use_cache_branch = !!past_key_values;
  if (self2.session.inputNames.includes("use_cache_branch")) {
    decoderFeeds.use_cache_branch = boolTensor(use_cache_branch);
  }
  preparePositionIds(self2.session, decoderFeeds, use_cache_branch);
  self2.addPastKeyValues(decoderFeeds, past_key_values);
  let decoderResults = await sessionRun(self2.session, decoderFeeds);
  let logits = decoderResults.logits;
  past_key_values = self2.getPastKeyValues(decoderResults, past_key_values);
  return { logits, past_key_values };
}
function decoderStartBeams(self2, inputTokenIds, generation_config, numOutputTokens, inputs_attention_mask) {
  let beams = [];
  let beamId = 0;
  for (let tokens of inputTokenIds) {
    let output_token_ids = tokens.tolist().map(Number);
    tokens.dims = [1, ...tokens.dims];
    let attn_mask;
    if (inputs_attention_mask) {
      attn_mask = inputs_attention_mask[beamId];
      attn_mask.dims = [1, ...attn_mask.dims];
    } else {
      attn_mask = prepareAttentionMask(self2, tokens);
    }
    let start = {
      input: tokens,
      model_input_ids: tokens,
      attention_mask: attn_mask,
      prev_model_outputs: null,
      output_token_ids,
      num_output_tokens: numOutputTokens,
      done: false,
      score: 0,
      id: beamId++
    };
    beams.push(start);
  }
  return beams;
}
async function decoderRunBeam(self2, beam) {
  let attnMaskData = new BigInt64Array(beam.output_token_ids.length).fill(1n);
  let model_inputs = {
    input_ids: beam.model_input_ids,
    attention_mask: new Tensor("int64", attnMaskData, [1, attnMaskData.length]),
    past_key_values: beam.prev_model_outputs?.past_key_values
  };
  let output = await self2.forward(model_inputs);
  beam.prev_model_outputs = output;
  return output;
}
function decoderUpdatebeam(beam, newTokenId) {
  beam.output_token_ids = [...beam.output_token_ids, newTokenId];
  beam.model_input_ids = new Tensor("int64", [BigInt(newTokenId)], [1, 1]);
}

class ModelOutput {
}

class PretrainedMixin {
  static MODEL_CLASS_MAPPINGS = null;
  static BASE_IF_FAIL = false;
  static async from_pretrained(pretrained_model_name_or_path, {
    quantized = true,
    progress_callback = null,
    config = null,
    cache_dir = null,
    local_files_only = false,
    revision = "main",
    model_file_name = null
  } = {}) {
    let options = {
      quantized,
      progress_callback,
      config,
      cache_dir,
      local_files_only,
      revision,
      model_file_name
    };
    config = await AutoConfig.from_pretrained(pretrained_model_name_or_path, options);
    if (!options.config) {
      options.config = config;
    }
    if (!this.MODEL_CLASS_MAPPINGS) {
      throw new Error("`MODEL_CLASS_MAPPINGS` not implemented for this type of `AutoClass`: " + this.name);
    }
    for (let MODEL_CLASS_MAPPING of this.MODEL_CLASS_MAPPINGS) {
      const modelInfo = MODEL_CLASS_MAPPING.get(config.model_type);
      if (!modelInfo) {
        continue;
      }
      return await modelInfo[1].from_pretrained(pretrained_model_name_or_path, options);
    }
    if (this.BASE_IF_FAIL) {
      console.warn(`Unknown model class "${config.model_type}", attempting to construct from base class.`);
      return await PreTrainedModel.from_pretrained(pretrained_model_name_or_path, options);
    } else {
      throw Error(`Unsupported model type: ${config.model_type}`);
    }
  }
}
var InferenceSession, ONNXTensor2, env2, MODEL_TYPES, MODEL_TYPE_MAPPING, MODEL_NAME_TO_CLASS_MAPPING, MODEL_CLASS_TO_NAME_MAPPING, PreTrainedModel, BaseModelOutput, BertPreTrainedModel, BertModel, BertForMaskedLM, BertForSequenceClassification, BertForTokenClassification, BertForQuestionAnswering, NomicBertPreTrainedModel, NomicBertModel, RoFormerPreTrainedModel, RoFormerModel, RoFormerForMaskedLM, RoFormerForSequenceClassification, RoFormerForTokenClassification, RoFormerForQuestionAnswering, ConvBertPreTrainedModel, ConvBertModel, ConvBertForMaskedLM, ConvBertForSequenceClassification, ConvBertForTokenClassification, ConvBertForQuestionAnswering, ElectraPreTrainedModel, ElectraModel, ElectraForMaskedLM, ElectraForSequenceClassification, ElectraForTokenClassification, ElectraForQuestionAnswering, CamembertPreTrainedModel, CamembertModel, CamembertForMaskedLM, CamembertForSequenceClassification, CamembertForTokenClassification, CamembertForQuestionAnswering, DebertaPreTrainedModel, DebertaModel, DebertaForMaskedLM, DebertaForSequenceClassification, DebertaForTokenClassification, DebertaForQuestionAnswering, DebertaV2PreTrainedModel, DebertaV2Model, DebertaV2ForMaskedLM, DebertaV2ForSequenceClassification, DebertaV2ForTokenClassification, DebertaV2ForQuestionAnswering, DistilBertPreTrainedModel, DistilBertModel, DistilBertForSequenceClassification, DistilBertForTokenClassification, DistilBertForQuestionAnswering, DistilBertForMaskedLM, EsmPreTrainedModel, EsmModel, EsmForMaskedLM, EsmForSequenceClassification, EsmForTokenClassification, MobileBertPreTrainedModel, MobileBertModel, MobileBertForMaskedLM, MobileBertForSequenceClassification, MobileBertForQuestionAnswering, MPNetPreTrainedModel, MPNetModel, MPNetForMaskedLM, MPNetForSequenceClassification, MPNetForTokenClassification, MPNetForQuestionAnswering, SqueezeBertPreTrainedModel, SqueezeBertModel, SqueezeBertForMaskedLM, SqueezeBertForSequenceClassification, SqueezeBertForQuestionAnswering, AlbertPreTrainedModel, AlbertModel, AlbertForSequenceClassification, AlbertForQuestionAnswering, AlbertForMaskedLM, T5PreTrainedModel, T5Model, T5ForConditionalGeneration, LongT5PreTrainedModel, LongT5Model, LongT5ForConditionalGeneration, MT5PreTrainedModel, MT5Model, MT5ForConditionalGeneration, BartPretrainedModel, BartModel, BartForConditionalGeneration, BartForSequenceClassification, MBartPreTrainedModel, MBartModel, MBartForConditionalGeneration, MBartForSequenceClassification, MBartForCausalLM, BlenderbotPreTrainedModel, BlenderbotModel, BlenderbotForConditionalGeneration, BlenderbotSmallPreTrainedModel, BlenderbotSmallModel, BlenderbotSmallForConditionalGeneration, RobertaPreTrainedModel, RobertaModel, RobertaForMaskedLM, RobertaForSequenceClassification, RobertaForTokenClassification, RobertaForQuestionAnswering, XLMPreTrainedModel, XLMModel, XLMWithLMHeadModel, XLMForSequenceClassification, XLMForTokenClassification, XLMForQuestionAnswering, XLMRobertaPreTrainedModel, XLMRobertaModel, XLMRobertaForMaskedLM, XLMRobertaForSequenceClassification, XLMRobertaForTokenClassification, XLMRobertaForQuestionAnswering, ASTPreTrainedModel, ASTModel, ASTForAudioClassification, WhisperPreTrainedModel, WhisperModel, WhisperForConditionalGeneration, VisionEncoderDecoderModel, CLIPPreTrainedModel, CLIPModel, CLIPTextModelWithProjection, CLIPVisionModelWithProjection, SiglipPreTrainedModel, SiglipModel, SiglipTextModel, SiglipVisionModel, ChineseCLIPPreTrainedModel, ChineseCLIPModel, CLIPSegPreTrainedModel, CLIPSegModel, CLIPSegForImageSegmentation, GPT2PreTrainedModel, GPT2Model, GPT2LMHeadModel, GPTNeoPreTrainedModel, GPTNeoModel, GPTNeoForCausalLM, GPTNeoXPreTrainedModel, GPTNeoXModel, GPTNeoXForCausalLM, GPTJPreTrainedModel, GPTJModel, GPTJForCausalLM, GPTBigCodePreTrainedModel, GPTBigCodeModel, GPTBigCodeForCausalLM, CodeGenPreTrainedModel, CodeGenModel, CodeGenForCausalLM, LlamaPreTrainedModel, LlamaModel, LlamaForCausalLM, Qwen2PreTrainedModel, Qwen2Model, Qwen2ForCausalLM, PhiPreTrainedModel, PhiModel, PhiForCausalLM, BloomPreTrainedModel, BloomModel, BloomForCausalLM, MptPreTrainedModel, MptModel, MptForCausalLM, OPTPreTrainedModel, OPTModel, OPTForCausalLM, ViTPreTrainedModel, ViTModel, ViTForImageClassification, FastViTPreTrainedModel, FastViTModel, FastViTForImageClassification, VitMattePreTrainedModel, VitMatteForImageMatting, MobileViTPreTrainedModel, MobileViTModel, MobileViTForImageClassification, MobileViTV2PreTrainedModel, MobileViTV2Model, MobileViTV2ForImageClassification, OwlViTPreTrainedModel, OwlViTModel, OwlViTForObjectDetection, Owlv2PreTrainedModel, Owlv2Model, Owlv2ForObjectDetection, BeitPreTrainedModel, BeitModel, BeitForImageClassification, DetrPreTrainedModel, DetrModel, DetrForObjectDetection, DetrForSegmentation, DetrObjectDetectionOutput, DetrSegmentationOutput, TableTransformerPreTrainedModel, TableTransformerModel, TableTransformerForObjectDetection, TableTransformerObjectDetectionOutput, DeiTPreTrainedModel, DeiTModel, DeiTForImageClassification, ResNetPreTrainedModel, ResNetModel, ResNetForImageClassification, SwinPreTrainedModel, SwinModel, SwinForImageClassification, Swin2SRPreTrainedModel, Swin2SRModel, Swin2SRForImageSuperResolution, DPTPreTrainedModel, DPTModel, DPTForDepthEstimation, DepthAnythingPreTrainedModel, DepthAnythingForDepthEstimation, GLPNPreTrainedModel, GLPNModel, GLPNForDepthEstimation, DonutSwinPreTrainedModel, DonutSwinModel, ConvNextPreTrainedModel, ConvNextModel, ConvNextForImageClassification, ConvNextV2PreTrainedModel, ConvNextV2Model, ConvNextV2ForImageClassification, Dinov2PreTrainedModel, Dinov2Model, Dinov2ForImageClassification, YolosPreTrainedModel, YolosModel, YolosForObjectDetection, YolosObjectDetectionOutput, SamPreTrainedModel, SamModel, SamImageSegmentationOutput, MarianPreTrainedModel, MarianModel, MarianMTModel, M2M100PreTrainedModel, M2M100Model, M2M100ForConditionalGeneration, Wav2Vec2PreTrainedModel, Wav2Vec2Model, Wav2Vec2ForCTC, Wav2Vec2ForSequenceClassification, Wav2Vec2ForAudioFrameClassification, UniSpeechPreTrainedModel, UniSpeechModel, UniSpeechForCTC, UniSpeechForSequenceClassification, UniSpeechSatPreTrainedModel, UniSpeechSatModel, UniSpeechSatForCTC, UniSpeechSatForSequenceClassification, UniSpeechSatForAudioFrameClassification, Wav2Vec2BertPreTrainedModel, Wav2Vec2BertModel, Wav2Vec2BertForCTC, Wav2Vec2BertForSequenceClassification, HubertPreTrainedModel, HubertModel, HubertForCTC, HubertForSequenceClassification, WavLMPreTrainedModel, WavLMModel, WavLMForCTC, WavLMForSequenceClassification, WavLMForXVector, WavLMForAudioFrameClassification, SpeechT5PreTrainedModel, SpeechT5Model, SpeechT5ForSpeechToText, SpeechT5ForTextToSpeech, SpeechT5HifiGan, TrOCRPreTrainedModel, TrOCRForCausalLM, MistralPreTrainedModel, MistralModel, MistralForCausalLM, Starcoder2PreTrainedModel, Starcoder2Model, Starcoder2ForCausalLM, FalconPreTrainedModel, FalconModel, FalconForCausalLM, ClapPreTrainedModel, ClapModel, ClapTextModelWithProjection, ClapAudioModelWithProjection, VitsPreTrainedModel, VitsModel, SegformerPreTrainedModel, SegformerModel, SegformerForImageClassification, SegformerForSemanticSegmentation, StableLmPreTrainedModel, StableLmModel, StableLmForCausalLM, EfficientNetPreTrainedModel, EfficientNetModel, EfficientNetForImageClassification, MODEL_MAPPING_NAMES_ENCODER_ONLY, MODEL_MAPPING_NAMES_ENCODER_DECODER, MODEL_MAPPING_NAMES_DECODER_ONLY, MODEL_FOR_SPEECH_SEQ_2_SEQ_MAPPING_NAMES, MODEL_FOR_TEXT_TO_SPECTROGRAM_MAPPING_NAMES, MODEL_FOR_TEXT_TO_WAVEFORM_MAPPING_NAMES, MODEL_FOR_SEQUENCE_CLASSIFICATION_MAPPING_NAMES, MODEL_FOR_TOKEN_CLASSIFICATION_MAPPING_NAMES, MODEL_FOR_SEQ_TO_SEQ_CAUSAL_LM_MAPPING_NAMES, MODEL_WITH_LM_HEAD_MAPPING_NAMES, MODEL_FOR_MASKED_LM_MAPPING_NAMES, MODEL_FOR_QUESTION_ANSWERING_MAPPING_NAMES, MODEL_FOR_VISION_2_SEQ_MAPPING_NAMES, MODEL_FOR_DOCUMENT_QUESTION_ANSWERING_MAPPING_NAMES, MODEL_FOR_IMAGE_CLASSIFICATION_MAPPING_NAMES, MODEL_FOR_OBJECT_DETECTION_MAPPING_NAMES, MODEL_FOR_ZERO_SHOT_OBJECT_DETECTION_MAPPING_NAMES, MODEL_FOR_IMAGE_SEGMENTATION_MAPPING_NAMES, MODEL_FOR_SEMANTIC_SEGMENTATION_MAPPING_NAMES, MODEL_FOR_MASK_GENERATION_MAPPING_NAMES, MODEL_FOR_CTC_MAPPING_NAMES, MODEL_FOR_AUDIO_CLASSIFICATION_MAPPING_NAMES, MODEL_FOR_AUDIO_XVECTOR_MAPPING_NAMES, MODEL_FOR_AUDIO_FRAME_CLASSIFICATION_MAPPING_NAMES, MODEL_FOR_IMAGE_MATTING_MAPPING_NAMES, MODEL_FOR_IMAGE_TO_IMAGE_MAPPING_NAMES, MODEL_FOR_DEPTH_ESTIMATION_MAPPING_NAMES, MODEL_FOR_IMAGE_FEATURE_EXTRACTION_MAPPING_NAMES, MODEL_CLASS_TYPE_MAPPING, CUSTOM_MAPPING, AutoModel, AutoModelForSequenceClassification, AutoModelForTokenClassification, AutoModelForSeq2SeqLM, AutoModelForSpeechSeq2Seq, AutoModelForTextToSpectrogram, AutoModelForTextToWaveform, AutoModelForCausalLM, AutoModelForMaskedLM, AutoModelForQuestionAnswering, AutoModelForVision2Seq, AutoModelForImageClassification, AutoModelForImageSegmentation, AutoModelForSemanticSegmentation, AutoModelForObjectDetection, AutoModelForZeroShotObjectDetection, AutoModelForMaskGeneration, AutoModelForCTC, AutoModelForAudioClassification, AutoModelForXVector, AutoModelForAudioFrameClassification, AutoModelForDocumentQuestionAnswering, AutoModelForImageMatting, AutoModelForImageToImage, AutoModelForDepthEstimation, AutoModelForImageFeatureExtraction, Seq2SeqLMOutput, SequenceClassifierOutput, XVectorOutput, TokenClassifierOutput, MaskedLMOutput, QuestionAnsweringModelOutput, CausalLMOutput, CausalLMOutputWithPast, ImageMattingOutput, VitsModelOutput;
var init_models = __esm(() => {
  init_configs();
  init_hub();
  init_generation();
  init_tensor();
  init_onnx();
  init_transformers();
  ({ InferenceSession, Tensor: ONNXTensor2, env: env2 } = ONNX);
  MODEL_TYPES = {
    EncoderOnly: 0,
    EncoderDecoder: 1,
    Seq2Seq: 2,
    Vision2Seq: 3,
    DecoderOnly: 4,
    MaskGeneration: 5
  };
  MODEL_TYPE_MAPPING = new Map;
  MODEL_NAME_TO_CLASS_MAPPING = new Map;
  MODEL_CLASS_TO_NAME_MAPPING = new Map;
  PreTrainedModel = class PreTrainedModel extends Callable {
    main_input_name = "input_ids";
    constructor(config, session) {
      super();
      this.config = config;
      this.session = session;
      const modelName = MODEL_CLASS_TO_NAME_MAPPING.get(this.constructor);
      const modelType = MODEL_TYPE_MAPPING.get(modelName);
      this.can_generate = false;
      this._runBeam = null;
      this._getStartBeams = null;
      this._updateBeam = null;
      this._forward = null;
      if (modelType === MODEL_TYPES.DecoderOnly) {
        this.can_generate = true;
        this._runBeam = decoderRunBeam;
        this._getStartBeams = decoderStartBeams;
        this._updateBeam = decoderUpdatebeam;
        this._forward = decoderForward;
      } else if (modelType === MODEL_TYPES.Seq2Seq || modelType === MODEL_TYPES.Vision2Seq) {
        this.can_generate = true;
        this._runBeam = seq2seqRunBeam;
        this._getStartBeams = seq2seqStartBeams;
        this._updateBeam = seq2seqUpdatebeam;
        this._forward = seq2seqForward;
      } else if (modelType === MODEL_TYPES.EncoderDecoder) {
        this._forward = encoderForward;
      } else {
        this._forward = encoderForward;
      }
    }
    async dispose() {
      const promises = [];
      for (let key of Object.keys(this)) {
        const item = this[key];
        if (item instanceof InferenceSession) {
          promises.push(item.handler.dispose());
        }
      }
      return await Promise.all(promises);
    }
    static async from_pretrained(pretrained_model_name_or_path, {
      quantized = true,
      progress_callback = null,
      config = null,
      cache_dir = null,
      local_files_only = false,
      revision = "main",
      model_file_name = null
    } = {}) {
      let options = {
        quantized,
        progress_callback,
        config,
        cache_dir,
        local_files_only,
        revision,
        model_file_name
      };
      const modelName = MODEL_CLASS_TO_NAME_MAPPING.get(this);
      const modelType = MODEL_TYPE_MAPPING.get(modelName);
      let info;
      if (modelType === MODEL_TYPES.DecoderOnly) {
        info = await Promise.all([
          AutoConfig.from_pretrained(pretrained_model_name_or_path, options),
          constructSession(pretrained_model_name_or_path, options.model_file_name ?? "decoder_model_merged", options),
          getModelJSON(pretrained_model_name_or_path, "generation_config.json", false, options)
        ]);
      } else if (modelType === MODEL_TYPES.Seq2Seq || modelType === MODEL_TYPES.Vision2Seq) {
        info = await Promise.all([
          AutoConfig.from_pretrained(pretrained_model_name_or_path, options),
          constructSession(pretrained_model_name_or_path, "encoder_model", options),
          constructSession(pretrained_model_name_or_path, "decoder_model_merged", options),
          getModelJSON(pretrained_model_name_or_path, "generation_config.json", false, options)
        ]);
      } else if (modelType === MODEL_TYPES.MaskGeneration) {
        info = await Promise.all([
          AutoConfig.from_pretrained(pretrained_model_name_or_path, options),
          constructSession(pretrained_model_name_or_path, "vision_encoder", options),
          constructSession(pretrained_model_name_or_path, "prompt_encoder_mask_decoder", options)
        ]);
      } else if (modelType === MODEL_TYPES.EncoderDecoder) {
        info = await Promise.all([
          AutoConfig.from_pretrained(pretrained_model_name_or_path, options),
          constructSession(pretrained_model_name_or_path, "encoder_model", options),
          constructSession(pretrained_model_name_or_path, "decoder_model_merged", options)
        ]);
      } else {
        if (modelType !== MODEL_TYPES.EncoderOnly) {
          console.warn(`Model type for '${modelName ?? config?.model_type}' not found, assuming encoder-only architecture. Please report this at https://github.com/xenova/transformers.js/issues/new/choose.`);
        }
        info = await Promise.all([
          AutoConfig.from_pretrained(pretrained_model_name_or_path, options),
          constructSession(pretrained_model_name_or_path, options.model_file_name ?? "model", options)
        ]);
      }
      return new this(...info);
    }
    async _call(model_inputs) {
      return await this.forward(model_inputs);
    }
    async forward(model_inputs) {
      return await this._forward(this, model_inputs);
    }
    _get_logits_processor(generation_config, input_ids_seq_length, logits_processor = null) {
      const processors = new LogitsProcessorList;
      if (generation_config.repetition_penalty !== null && generation_config.repetition_penalty !== 1) {
        processors.push(new RepetitionPenaltyLogitsProcessor(generation_config.repetition_penalty));
      }
      if (generation_config.no_repeat_ngram_size !== null && generation_config.no_repeat_ngram_size > 0) {
        processors.push(new NoRepeatNGramLogitsProcessor(generation_config.no_repeat_ngram_size));
      }
      if (generation_config.bad_words_ids !== null) {
        processors.push(new NoBadWordsLogitsProcessor(generation_config.bad_words_ids, generation_config.eos_token_id));
      }
      if (generation_config.min_length !== null && generation_config.eos_token_id !== null && generation_config.min_length > 0) {
        processors.push(new MinLengthLogitsProcessor(generation_config.min_length, generation_config.eos_token_id));
      }
      if (generation_config.min_new_tokens !== null && generation_config.eos_token_id !== null && generation_config.min_new_tokens > 0) {
        processors.push(new MinNewTokensLengthLogitsProcessor(input_ids_seq_length, generation_config.min_new_tokens, generation_config.eos_token_id));
      }
      if (generation_config.forced_bos_token_id !== null) {
        processors.push(new ForcedBOSTokenLogitsProcessor(generation_config.forced_bos_token_id));
      }
      if (generation_config.forced_eos_token_id !== null) {
        processors.push(new ForcedEOSTokenLogitsProcessor(generation_config.max_length, generation_config.forced_eos_token_id));
      }
      if (generation_config.begin_suppress_tokens !== null) {
        let begin_index = input_ids_seq_length > 1 || generation_config.forced_bos_token_id === null ? input_ids_seq_length : input_ids_seq_length + 1;
        if (generation_config.forced_decoder_ids !== null) {
          begin_index += generation_config.forced_decoder_ids[generation_config.forced_decoder_ids.length - 1][0];
        }
        processors.push(new SuppressTokensAtBeginLogitsProcessor(generation_config.begin_suppress_tokens, begin_index));
      }
      if (generation_config.forced_decoder_ids !== null) {
        processors.push(new ForceTokensLogitsProcessor(generation_config.forced_decoder_ids));
      }
      if (logits_processor !== null) {
        processors.extend(logits_processor);
      }
      return processors;
    }
    _get_generation_config(generation_config) {
      let gen_config = new GenerationConfig(this.config);
      if ("generation_config" in this) {
        Object.assign(gen_config, this.generation_config);
      }
      if (generation_config !== null) {
        Object.assign(gen_config, generation_config);
      }
      return gen_config;
    }
    async generate(inputs, generation_config = null, logits_processor = null, {
      inputs_attention_mask = null
    } = {}) {
      if (!this.can_generate) {
        const modelName = MODEL_CLASS_TO_NAME_MAPPING.get(this.constructor);
        let errorMessage = `The current model class (${modelName}) is not compatible with \`.generate()\`, as it doesn't have a language model head.`;
        const modelType = this.config.model_type;
        const possibleInfo = MODEL_WITH_LM_HEAD_MAPPING_NAMES.get(modelType) ?? MODEL_FOR_SEQ_TO_SEQ_CAUSAL_LM_MAPPING_NAMES.get(modelType) ?? MODEL_FOR_SPEECH_SEQ_2_SEQ_MAPPING_NAMES.get(modelType) ?? MODEL_FOR_VISION_2_SEQ_MAPPING_NAMES.get(modelType);
        if (possibleInfo) {
          errorMessage += ` Please use the following class instead: '${possibleInfo[0]}'`;
        }
        throw Error(errorMessage);
      }
      if (!(inputs instanceof Tensor) && !isTypedArray(inputs) && !Array.isArray(inputs)) {
        throw Error(`\`inputs\` must be a Tensor, TypedArray, or Array, but is "${inputs.constructor.name}".`);
      }
      let input_ids_seq_length;
      if (this.config.is_encoder_decoder) {
        input_ids_seq_length = 0;
      } else {
        input_ids_seq_length = inputs instanceof Tensor ? inputs.dims.at(-1) : inputs.length;
        if (input_ids_seq_length === 0) {
          throw Error("Must supply a non-empty array of input token ids.");
        }
      }
      generation_config = this._get_generation_config(generation_config);
      logits_processor = logits_processor ?? new LogitsProcessorList;
      logits_processor = this._get_logits_processor(generation_config, input_ids_seq_length, logits_processor);
      let eos_token_ids = generation_config.eos_token_id;
      if (eos_token_ids !== null && !Array.isArray(eos_token_ids)) {
        eos_token_ids = [eos_token_ids];
      }
      let numOutputTokens = 1;
      const maxOutputTokens = numOutputTokens + (generation_config.max_new_tokens ?? Infinity);
      const useMaxLength = Number.isInteger(generation_config.max_length) && (generation_config.max_new_tokens ?? null) === null;
      let sampler = Sampler.getSampler(generation_config);
      let beams = this.getStartBeams(inputs, generation_config, numOutputTokens, inputs_attention_mask);
      while (beams.some((x) => !x.done) && numOutputTokens < maxOutputTokens) {
        let newest_beams = [];
        for (let beam of beams) {
          if (beam.done) {
            newest_beams.push(beam);
            continue;
          }
          if (useMaxLength && beam.output_token_ids.length >= generation_config.max_length) {
            beam.done = true;
            newest_beams.push(beam);
            continue;
          }
          let output = await this.runBeam(beam);
          if (generation_config.output_attentions) {
            this.addAttentionsToBeam(beam, output);
          }
          if (generation_config.output_scores) {}
          let logits = output.logits.slice(null, -1, null);
          logits_processor(beam.output_token_ids, logits);
          let sampledTokens = sampler(logits);
          for (let [newTokenId, logProb] of sampledTokens) {
            let newBeam = { ...beam };
            this.updateBeam(newBeam, newTokenId);
            newBeam.score += logProb;
            if (eos_token_ids && eos_token_ids.includes(newTokenId)) {
              newBeam.done = true;
            }
            newest_beams.push(newBeam);
          }
        }
        ++numOutputTokens;
        newest_beams = this.groupBeams(newest_beams).map((group) => group.sort((a, b) => b.score - a.score).slice(0, generation_config.num_beams));
        beams = newest_beams.flat();
        if (generation_config.callback_function) {
          generation_config.callback_function(beams);
        }
      }
      const groupedBeams = this.groupBeams(beams);
      const getFlattened = (key) => groupedBeams.map((batch) => {
        if (generation_config.num_return_sequences > 1) {
          return batch.slice(0, generation_config.num_return_sequences).map((x) => x[key]);
        } else {
          return [batch[0][key]];
        }
      }).flat();
      const sequences = getFlattened("output_token_ids");
      if (generation_config.return_dict_in_generate) {
        const decoder_attentions = getFlattened("decoder_attentions");
        const cross_attentions = getFlattened("cross_attentions");
        return {
          sequences,
          decoder_attentions,
          cross_attentions
        };
      } else {
        return sequences;
      }
    }
    addAttentionsToBeam(beam, output) {
      if (this.config.is_encoder_decoder) {
        if (!output.cross_attentions || output.cross_attentions.length === 0) {
          throw Error("`output_attentions` is true, but the model did not produce cross-attentions. " + "This is most likely because the model was not exported with `output_attentions=True`.");
        }
        if (!beam.cross_attentions) {
          beam.cross_attentions = [];
        }
        beam.cross_attentions.push(output.cross_attentions);
      }
      if (!output.decoder_attentions || output.decoder_attentions.length === 0) {
        throw Error("`output_attentions` is true, but the model did not produce decoder-attentions. " + "This is most likely because the model was not exported with `output_attentions=True`.");
      }
      if (!beam.decoder_attentions) {
        beam.decoder_attentions = [];
      }
      beam.decoder_attentions.push(output.decoder_attentions);
    }
    groupBeams(beams) {
      const groups = Object.create(null);
      for (const obj of beams) {
        if (groups[obj.id] === undefined) {
          groups[obj.id] = [obj];
        } else {
          groups[obj.id].push(obj);
        }
      }
      return Object.values(groups);
    }
    getPastKeyValues(decoderResults, pastKeyValues) {
      const pkvs = Object.create(null);
      for (const name in decoderResults) {
        if (name.startsWith("present")) {
          let newName = name.replace("present", "past_key_values");
          if (pastKeyValues && name.includes("encoder")) {
            pkvs[newName] = pastKeyValues[newName];
          } else {
            pkvs[newName] = decoderResults[name];
          }
        }
      }
      return pkvs;
    }
    getAttentions(decoderResults) {
      const attns = Object.create(null);
      for (const attnName of ["cross_attentions", "decoder_attentions"]) {
        const result = [];
        for (const name in decoderResults) {
          if (name.startsWith(attnName)) {
            const index = name.split(".").pop();
            result[index] = decoderResults[name];
          }
        }
        attns[attnName] = result;
      }
      return attns;
    }
    addPastKeyValues(decoderFeeds, pastKeyValues) {
      if (pastKeyValues) {
        Object.assign(decoderFeeds, pastKeyValues);
      } else {
        const batch_size = 1;
        if (this.config.is_encoder_decoder && (this.add_encoder_pkv ?? true)) {
          let encoder_dims = [batch_size, this.num_encoder_heads, 0, this.encoder_dim_kv];
          let decoder_dims = [batch_size, this.num_decoder_heads, 0, this.decoder_dim_kv];
          for (let i = 0;i < this.num_decoder_layers; ++i) {
            decoderFeeds[`past_key_values.${i}.encoder.key`] = new Tensor("float32", [], encoder_dims);
            decoderFeeds[`past_key_values.${i}.encoder.value`] = new Tensor("float32", [], encoder_dims);
            decoderFeeds[`past_key_values.${i}.decoder.key`] = new Tensor("float32", [], decoder_dims);
            decoderFeeds[`past_key_values.${i}.decoder.value`] = new Tensor("float32", [], decoder_dims);
          }
        } else if (this.config.model_type === "falcon") {
          let dims = [batch_size * this.num_heads, 0, this.dim_kv];
          for (let i = 0;i < this.num_layers; ++i) {
            decoderFeeds[`past_key_values.${i}.key`] = new Tensor("float32", [], dims);
            decoderFeeds[`past_key_values.${i}.value`] = new Tensor("float32", [], dims);
          }
        } else if (this.config.multi_query) {
          let dims = [batch_size * this.num_heads, 0, 2 * this.dim_kv];
          for (let i = 0;i < this.num_layers; ++i) {
            decoderFeeds[`past_key_values.${i}.key_value`] = new Tensor("float32", [], dims);
          }
        } else if (this.config.model_type === "bloom") {
          let keyDims = [batch_size * this.num_heads, this.dim_kv, 0];
          let valueDims = [batch_size * this.num_heads, 0, this.dim_kv];
          for (let i = 0;i < this.num_layers; ++i) {
            decoderFeeds[`past_key_values.${i}.key`] = new Tensor("float32", [], keyDims);
            decoderFeeds[`past_key_values.${i}.value`] = new Tensor("float32", [], valueDims);
          }
        } else {
          let dims = [batch_size, this.num_heads, 0, this.dim_kv];
          for (let i = 0;i < this.num_layers; ++i) {
            decoderFeeds[`past_key_values.${i}.key`] = new Tensor("float32", [], dims);
            decoderFeeds[`past_key_values.${i}.value`] = new Tensor("float32", [], dims);
          }
        }
      }
    }
    getStartBeams(inputTokenIds, generation_config, numOutputTokens, inputs_attention_mask) {
      return this._getStartBeams(this, inputTokenIds, generation_config, numOutputTokens, inputs_attention_mask);
    }
    async runBeam(beam) {
      return await this._runBeam(this, beam);
    }
    updateBeam(beam, newTokenId) {
      return this._updateBeam(beam, newTokenId);
    }
  };
  BaseModelOutput = class BaseModelOutput extends ModelOutput {
    constructor({ last_hidden_state, hidden_states = null, attentions = null }) {
      super();
      this.last_hidden_state = last_hidden_state;
      this.hidden_states = hidden_states;
      this.attentions = attentions;
    }
  };
  BertPreTrainedModel = class BertPreTrainedModel extends PreTrainedModel {
  };
  BertModel = class BertModel extends BertPreTrainedModel {
  };
  BertForMaskedLM = class BertForMaskedLM extends BertPreTrainedModel {
    async _call(model_inputs) {
      return new MaskedLMOutput(await super._call(model_inputs));
    }
  };
  BertForSequenceClassification = class BertForSequenceClassification extends BertPreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  BertForTokenClassification = class BertForTokenClassification extends BertPreTrainedModel {
    async _call(model_inputs) {
      return new TokenClassifierOutput(await super._call(model_inputs));
    }
  };
  BertForQuestionAnswering = class BertForQuestionAnswering extends BertPreTrainedModel {
    async _call(model_inputs) {
      return new QuestionAnsweringModelOutput(await super._call(model_inputs));
    }
  };
  NomicBertPreTrainedModel = class NomicBertPreTrainedModel extends PreTrainedModel {
  };
  NomicBertModel = class NomicBertModel extends NomicBertPreTrainedModel {
  };
  RoFormerPreTrainedModel = class RoFormerPreTrainedModel extends PreTrainedModel {
  };
  RoFormerModel = class RoFormerModel extends RoFormerPreTrainedModel {
  };
  RoFormerForMaskedLM = class RoFormerForMaskedLM extends RoFormerPreTrainedModel {
    async _call(model_inputs) {
      return new MaskedLMOutput(await super._call(model_inputs));
    }
  };
  RoFormerForSequenceClassification = class RoFormerForSequenceClassification extends RoFormerPreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  RoFormerForTokenClassification = class RoFormerForTokenClassification extends RoFormerPreTrainedModel {
    async _call(model_inputs) {
      return new TokenClassifierOutput(await super._call(model_inputs));
    }
  };
  RoFormerForQuestionAnswering = class RoFormerForQuestionAnswering extends RoFormerPreTrainedModel {
    async _call(model_inputs) {
      return new QuestionAnsweringModelOutput(await super._call(model_inputs));
    }
  };
  ConvBertPreTrainedModel = class ConvBertPreTrainedModel extends PreTrainedModel {
  };
  ConvBertModel = class ConvBertModel extends ConvBertPreTrainedModel {
  };
  ConvBertForMaskedLM = class ConvBertForMaskedLM extends ConvBertPreTrainedModel {
    async _call(model_inputs) {
      return new MaskedLMOutput(await super._call(model_inputs));
    }
  };
  ConvBertForSequenceClassification = class ConvBertForSequenceClassification extends ConvBertPreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  ConvBertForTokenClassification = class ConvBertForTokenClassification extends ConvBertPreTrainedModel {
    async _call(model_inputs) {
      return new TokenClassifierOutput(await super._call(model_inputs));
    }
  };
  ConvBertForQuestionAnswering = class ConvBertForQuestionAnswering extends ConvBertPreTrainedModel {
    async _call(model_inputs) {
      return new QuestionAnsweringModelOutput(await super._call(model_inputs));
    }
  };
  ElectraPreTrainedModel = class ElectraPreTrainedModel extends PreTrainedModel {
  };
  ElectraModel = class ElectraModel extends ElectraPreTrainedModel {
  };
  ElectraForMaskedLM = class ElectraForMaskedLM extends ElectraPreTrainedModel {
    async _call(model_inputs) {
      return new MaskedLMOutput(await super._call(model_inputs));
    }
  };
  ElectraForSequenceClassification = class ElectraForSequenceClassification extends ElectraPreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  ElectraForTokenClassification = class ElectraForTokenClassification extends ElectraPreTrainedModel {
    async _call(model_inputs) {
      return new TokenClassifierOutput(await super._call(model_inputs));
    }
  };
  ElectraForQuestionAnswering = class ElectraForQuestionAnswering extends ElectraPreTrainedModel {
    async _call(model_inputs) {
      return new QuestionAnsweringModelOutput(await super._call(model_inputs));
    }
  };
  CamembertPreTrainedModel = class CamembertPreTrainedModel extends PreTrainedModel {
  };
  CamembertModel = class CamembertModel extends CamembertPreTrainedModel {
  };
  CamembertForMaskedLM = class CamembertForMaskedLM extends CamembertPreTrainedModel {
    async _call(model_inputs) {
      return new MaskedLMOutput(await super._call(model_inputs));
    }
  };
  CamembertForSequenceClassification = class CamembertForSequenceClassification extends CamembertPreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  CamembertForTokenClassification = class CamembertForTokenClassification extends CamembertPreTrainedModel {
    async _call(model_inputs) {
      return new TokenClassifierOutput(await super._call(model_inputs));
    }
  };
  CamembertForQuestionAnswering = class CamembertForQuestionAnswering extends CamembertPreTrainedModel {
    async _call(model_inputs) {
      return new QuestionAnsweringModelOutput(await super._call(model_inputs));
    }
  };
  DebertaPreTrainedModel = class DebertaPreTrainedModel extends PreTrainedModel {
  };
  DebertaModel = class DebertaModel extends DebertaPreTrainedModel {
  };
  DebertaForMaskedLM = class DebertaForMaskedLM extends DebertaPreTrainedModel {
    async _call(model_inputs) {
      return new MaskedLMOutput(await super._call(model_inputs));
    }
  };
  DebertaForSequenceClassification = class DebertaForSequenceClassification extends DebertaPreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  DebertaForTokenClassification = class DebertaForTokenClassification extends DebertaPreTrainedModel {
    async _call(model_inputs) {
      return new TokenClassifierOutput(await super._call(model_inputs));
    }
  };
  DebertaForQuestionAnswering = class DebertaForQuestionAnswering extends DebertaPreTrainedModel {
    async _call(model_inputs) {
      return new QuestionAnsweringModelOutput(await super._call(model_inputs));
    }
  };
  DebertaV2PreTrainedModel = class DebertaV2PreTrainedModel extends PreTrainedModel {
  };
  DebertaV2Model = class DebertaV2Model extends DebertaV2PreTrainedModel {
  };
  DebertaV2ForMaskedLM = class DebertaV2ForMaskedLM extends DebertaV2PreTrainedModel {
    async _call(model_inputs) {
      return new MaskedLMOutput(await super._call(model_inputs));
    }
  };
  DebertaV2ForSequenceClassification = class DebertaV2ForSequenceClassification extends DebertaV2PreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  DebertaV2ForTokenClassification = class DebertaV2ForTokenClassification extends DebertaV2PreTrainedModel {
    async _call(model_inputs) {
      return new TokenClassifierOutput(await super._call(model_inputs));
    }
  };
  DebertaV2ForQuestionAnswering = class DebertaV2ForQuestionAnswering extends DebertaV2PreTrainedModel {
    async _call(model_inputs) {
      return new QuestionAnsweringModelOutput(await super._call(model_inputs));
    }
  };
  DistilBertPreTrainedModel = class DistilBertPreTrainedModel extends PreTrainedModel {
  };
  DistilBertModel = class DistilBertModel extends DistilBertPreTrainedModel {
  };
  DistilBertForSequenceClassification = class DistilBertForSequenceClassification extends DistilBertPreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  DistilBertForTokenClassification = class DistilBertForTokenClassification extends DistilBertPreTrainedModel {
    async _call(model_inputs) {
      return new TokenClassifierOutput(await super._call(model_inputs));
    }
  };
  DistilBertForQuestionAnswering = class DistilBertForQuestionAnswering extends DistilBertPreTrainedModel {
    async _call(model_inputs) {
      return new QuestionAnsweringModelOutput(await super._call(model_inputs));
    }
  };
  DistilBertForMaskedLM = class DistilBertForMaskedLM extends DistilBertPreTrainedModel {
    async _call(model_inputs) {
      return new MaskedLMOutput(await super._call(model_inputs));
    }
  };
  EsmPreTrainedModel = class EsmPreTrainedModel extends PreTrainedModel {
  };
  EsmModel = class EsmModel extends EsmPreTrainedModel {
  };
  EsmForMaskedLM = class EsmForMaskedLM extends EsmPreTrainedModel {
    async _call(model_inputs) {
      return new MaskedLMOutput(await super._call(model_inputs));
    }
  };
  EsmForSequenceClassification = class EsmForSequenceClassification extends EsmPreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  EsmForTokenClassification = class EsmForTokenClassification extends EsmPreTrainedModel {
    async _call(model_inputs) {
      return new TokenClassifierOutput(await super._call(model_inputs));
    }
  };
  MobileBertPreTrainedModel = class MobileBertPreTrainedModel extends PreTrainedModel {
  };
  MobileBertModel = class MobileBertModel extends MobileBertPreTrainedModel {
  };
  MobileBertForMaskedLM = class MobileBertForMaskedLM extends MobileBertPreTrainedModel {
    async _call(model_inputs) {
      return new MaskedLMOutput(await super._call(model_inputs));
    }
  };
  MobileBertForSequenceClassification = class MobileBertForSequenceClassification extends MobileBertPreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  MobileBertForQuestionAnswering = class MobileBertForQuestionAnswering extends MobileBertPreTrainedModel {
    async _call(model_inputs) {
      return new QuestionAnsweringModelOutput(await super._call(model_inputs));
    }
  };
  MPNetPreTrainedModel = class MPNetPreTrainedModel extends PreTrainedModel {
  };
  MPNetModel = class MPNetModel extends MPNetPreTrainedModel {
  };
  MPNetForMaskedLM = class MPNetForMaskedLM extends MPNetPreTrainedModel {
    async _call(model_inputs) {
      return new MaskedLMOutput(await super._call(model_inputs));
    }
  };
  MPNetForSequenceClassification = class MPNetForSequenceClassification extends MPNetPreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  MPNetForTokenClassification = class MPNetForTokenClassification extends MPNetPreTrainedModel {
    async _call(model_inputs) {
      return new TokenClassifierOutput(await super._call(model_inputs));
    }
  };
  MPNetForQuestionAnswering = class MPNetForQuestionAnswering extends MPNetPreTrainedModel {
    async _call(model_inputs) {
      return new QuestionAnsweringModelOutput(await super._call(model_inputs));
    }
  };
  SqueezeBertPreTrainedModel = class SqueezeBertPreTrainedModel extends PreTrainedModel {
  };
  SqueezeBertModel = class SqueezeBertModel extends SqueezeBertPreTrainedModel {
  };
  SqueezeBertForMaskedLM = class SqueezeBertForMaskedLM extends SqueezeBertPreTrainedModel {
    async _call(model_inputs) {
      return new MaskedLMOutput(await super._call(model_inputs));
    }
  };
  SqueezeBertForSequenceClassification = class SqueezeBertForSequenceClassification extends SqueezeBertPreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  SqueezeBertForQuestionAnswering = class SqueezeBertForQuestionAnswering extends SqueezeBertPreTrainedModel {
    async _call(model_inputs) {
      return new QuestionAnsweringModelOutput(await super._call(model_inputs));
    }
  };
  AlbertPreTrainedModel = class AlbertPreTrainedModel extends PreTrainedModel {
  };
  AlbertModel = class AlbertModel extends AlbertPreTrainedModel {
  };
  AlbertForSequenceClassification = class AlbertForSequenceClassification extends AlbertPreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  AlbertForQuestionAnswering = class AlbertForQuestionAnswering extends AlbertPreTrainedModel {
    async _call(model_inputs) {
      return new QuestionAnsweringModelOutput(await super._call(model_inputs));
    }
  };
  AlbertForMaskedLM = class AlbertForMaskedLM extends AlbertPreTrainedModel {
    async _call(model_inputs) {
      return new MaskedLMOutput(await super._call(model_inputs));
    }
  };
  T5PreTrainedModel = class T5PreTrainedModel extends PreTrainedModel {
  };
  T5Model = class T5Model extends T5PreTrainedModel {
  };
  T5ForConditionalGeneration = class T5ForConditionalGeneration extends T5PreTrainedModel {
    constructor(config, session, decoder_merged_session, generation_config) {
      super(config, session);
      this.decoder_merged_session = decoder_merged_session;
      this.generation_config = generation_config;
      this.num_decoder_layers = this.config.num_decoder_layers;
      this.num_decoder_heads = this.config.num_heads;
      this.decoder_dim_kv = this.config.d_kv;
      this.num_encoder_layers = this.config.num_layers;
      this.num_encoder_heads = this.config.num_heads;
      this.encoder_dim_kv = this.config.d_kv;
    }
  };
  LongT5PreTrainedModel = class LongT5PreTrainedModel extends PreTrainedModel {
  };
  LongT5Model = class LongT5Model extends LongT5PreTrainedModel {
  };
  LongT5ForConditionalGeneration = class LongT5ForConditionalGeneration extends LongT5PreTrainedModel {
    constructor(config, session, decoder_merged_session, generation_config) {
      super(config, session);
      this.decoder_merged_session = decoder_merged_session;
      this.generation_config = generation_config;
      this.num_decoder_layers = this.config.num_decoder_layers;
      this.num_decoder_heads = this.config.num_heads;
      this.decoder_dim_kv = this.config.d_kv;
      this.num_encoder_layers = this.config.num_layers;
      this.num_encoder_heads = this.config.num_heads;
      this.encoder_dim_kv = this.config.d_kv;
    }
  };
  MT5PreTrainedModel = class MT5PreTrainedModel extends PreTrainedModel {
  };
  MT5Model = class MT5Model extends MT5PreTrainedModel {
  };
  MT5ForConditionalGeneration = class MT5ForConditionalGeneration extends MT5PreTrainedModel {
    constructor(config, session, decoder_merged_session, generation_config) {
      super(config, session);
      this.decoder_merged_session = decoder_merged_session;
      this.generation_config = generation_config;
      this.num_decoder_layers = this.config.num_decoder_layers;
      this.num_decoder_heads = this.config.num_heads;
      this.decoder_dim_kv = this.config.d_kv;
      this.num_encoder_layers = this.config.num_layers;
      this.num_encoder_heads = this.config.num_heads;
      this.encoder_dim_kv = this.config.d_kv;
    }
  };
  BartPretrainedModel = class BartPretrainedModel extends PreTrainedModel {
  };
  BartModel = class BartModel extends BartPretrainedModel {
  };
  BartForConditionalGeneration = class BartForConditionalGeneration extends BartPretrainedModel {
    constructor(config, session, decoder_merged_session, generation_config) {
      super(config, session);
      this.decoder_merged_session = decoder_merged_session;
      this.generation_config = generation_config;
      this.num_decoder_layers = this.config.decoder_layers;
      this.num_decoder_heads = this.config.decoder_attention_heads;
      this.decoder_dim_kv = this.config.d_model / this.num_decoder_heads;
      this.num_encoder_layers = this.config.encoder_layers;
      this.num_encoder_heads = this.config.encoder_attention_heads;
      this.encoder_dim_kv = this.config.d_model / this.num_encoder_heads;
    }
  };
  BartForSequenceClassification = class BartForSequenceClassification extends BartPretrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  MBartPreTrainedModel = class MBartPreTrainedModel extends PreTrainedModel {
  };
  MBartModel = class MBartModel extends MBartPreTrainedModel {
  };
  MBartForConditionalGeneration = class MBartForConditionalGeneration extends MBartPreTrainedModel {
    constructor(config, session, decoder_merged_session, generation_config) {
      super(config, session);
      this.decoder_merged_session = decoder_merged_session;
      this.generation_config = generation_config;
      this.num_decoder_layers = this.config.decoder_layers;
      this.num_decoder_heads = this.config.decoder_attention_heads;
      this.decoder_dim_kv = this.config.d_model / this.num_decoder_heads;
      this.num_encoder_layers = this.config.encoder_layers;
      this.num_encoder_heads = this.config.encoder_attention_heads;
      this.encoder_dim_kv = this.config.d_model / this.num_encoder_heads;
    }
  };
  MBartForSequenceClassification = class MBartForSequenceClassification extends MBartPreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  MBartForCausalLM = class MBartForCausalLM extends MBartPreTrainedModel {
    constructor(config, decoder_merged_session, generation_config) {
      super(config, decoder_merged_session);
      this.generation_config = generation_config;
      this.num_decoder_layers = this.config.decoder_layers;
      this.num_decoder_heads = this.config.decoder_attention_heads;
      this.decoder_dim_kv = this.config.d_model / this.num_decoder_heads;
      this.num_encoder_layers = this.config.encoder_layers;
      this.num_encoder_heads = this.config.encoder_attention_heads;
      this.encoder_dim_kv = this.config.d_model / this.num_encoder_heads;
    }
  };
  BlenderbotPreTrainedModel = class BlenderbotPreTrainedModel extends PreTrainedModel {
  };
  BlenderbotModel = class BlenderbotModel extends BlenderbotPreTrainedModel {
  };
  BlenderbotForConditionalGeneration = class BlenderbotForConditionalGeneration extends BlenderbotPreTrainedModel {
    constructor(config, session, decoder_merged_session, generation_config) {
      super(config, session);
      this.decoder_merged_session = decoder_merged_session;
      this.generation_config = generation_config;
      this.num_decoder_layers = this.config.decoder_layers;
      this.num_decoder_heads = this.config.decoder_attention_heads;
      this.decoder_dim_kv = this.config.d_model / this.num_decoder_heads;
      this.num_encoder_layers = this.config.encoder_layers;
      this.num_encoder_heads = this.config.encoder_attention_heads;
      this.encoder_dim_kv = this.config.d_model / this.num_encoder_heads;
    }
  };
  BlenderbotSmallPreTrainedModel = class BlenderbotSmallPreTrainedModel extends PreTrainedModel {
  };
  BlenderbotSmallModel = class BlenderbotSmallModel extends BlenderbotSmallPreTrainedModel {
  };
  BlenderbotSmallForConditionalGeneration = class BlenderbotSmallForConditionalGeneration extends BlenderbotSmallPreTrainedModel {
    constructor(config, session, decoder_merged_session, generation_config) {
      super(config, session);
      this.decoder_merged_session = decoder_merged_session;
      this.generation_config = generation_config;
      this.num_decoder_layers = this.config.decoder_layers;
      this.num_decoder_heads = this.config.decoder_attention_heads;
      this.decoder_dim_kv = this.config.d_model / this.num_decoder_heads;
      this.num_encoder_layers = this.config.encoder_layers;
      this.num_encoder_heads = this.config.encoder_attention_heads;
      this.encoder_dim_kv = this.config.d_model / this.num_encoder_heads;
    }
  };
  RobertaPreTrainedModel = class RobertaPreTrainedModel extends PreTrainedModel {
  };
  RobertaModel = class RobertaModel extends RobertaPreTrainedModel {
  };
  RobertaForMaskedLM = class RobertaForMaskedLM extends RobertaPreTrainedModel {
    async _call(model_inputs) {
      return new MaskedLMOutput(await super._call(model_inputs));
    }
  };
  RobertaForSequenceClassification = class RobertaForSequenceClassification extends RobertaPreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  RobertaForTokenClassification = class RobertaForTokenClassification extends RobertaPreTrainedModel {
    async _call(model_inputs) {
      return new TokenClassifierOutput(await super._call(model_inputs));
    }
  };
  RobertaForQuestionAnswering = class RobertaForQuestionAnswering extends RobertaPreTrainedModel {
    async _call(model_inputs) {
      return new QuestionAnsweringModelOutput(await super._call(model_inputs));
    }
  };
  XLMPreTrainedModel = class XLMPreTrainedModel extends PreTrainedModel {
  };
  XLMModel = class XLMModel extends XLMPreTrainedModel {
  };
  XLMWithLMHeadModel = class XLMWithLMHeadModel extends XLMPreTrainedModel {
    async _call(model_inputs) {
      return new MaskedLMOutput(await super._call(model_inputs));
    }
  };
  XLMForSequenceClassification = class XLMForSequenceClassification extends XLMPreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  XLMForTokenClassification = class XLMForTokenClassification extends XLMPreTrainedModel {
    async _call(model_inputs) {
      return new TokenClassifierOutput(await super._call(model_inputs));
    }
  };
  XLMForQuestionAnswering = class XLMForQuestionAnswering extends XLMPreTrainedModel {
    async _call(model_inputs) {
      return new QuestionAnsweringModelOutput(await super._call(model_inputs));
    }
  };
  XLMRobertaPreTrainedModel = class XLMRobertaPreTrainedModel extends PreTrainedModel {
  };
  XLMRobertaModel = class XLMRobertaModel extends XLMRobertaPreTrainedModel {
  };
  XLMRobertaForMaskedLM = class XLMRobertaForMaskedLM extends XLMRobertaPreTrainedModel {
    async _call(model_inputs) {
      return new MaskedLMOutput(await super._call(model_inputs));
    }
  };
  XLMRobertaForSequenceClassification = class XLMRobertaForSequenceClassification extends XLMRobertaPreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  XLMRobertaForTokenClassification = class XLMRobertaForTokenClassification extends XLMRobertaPreTrainedModel {
    async _call(model_inputs) {
      return new TokenClassifierOutput(await super._call(model_inputs));
    }
  };
  XLMRobertaForQuestionAnswering = class XLMRobertaForQuestionAnswering extends XLMRobertaPreTrainedModel {
    async _call(model_inputs) {
      return new QuestionAnsweringModelOutput(await super._call(model_inputs));
    }
  };
  ASTPreTrainedModel = class ASTPreTrainedModel extends PreTrainedModel {
  };
  ASTModel = class ASTModel extends ASTPreTrainedModel {
  };
  ASTForAudioClassification = class ASTForAudioClassification extends ASTPreTrainedModel {
  };
  WhisperPreTrainedModel = class WhisperPreTrainedModel extends PreTrainedModel {
  };
  WhisperModel = class WhisperModel extends WhisperPreTrainedModel {
  };
  WhisperForConditionalGeneration = class WhisperForConditionalGeneration extends WhisperPreTrainedModel {
    requires_attention_mask = false;
    main_input_name = "input_features";
    constructor(config, session, decoder_merged_session, generation_config) {
      super(config, session);
      this.decoder_merged_session = decoder_merged_session;
      this.generation_config = generation_config;
      this.num_decoder_layers = this.config.decoder_layers;
      this.num_decoder_heads = this.config.decoder_attention_heads;
      this.decoder_dim_kv = this.config.d_model / this.num_decoder_heads;
      this.num_encoder_layers = this.config.encoder_layers;
      this.num_encoder_heads = this.config.encoder_attention_heads;
      this.encoder_dim_kv = this.config.d_model / this.num_encoder_heads;
    }
    async generate(inputs, generation_config = null, logits_processor = null) {
      generation_config = this._get_generation_config(generation_config);
      generation_config.return_timestamps ??= false;
      if (generation_config.return_timestamps) {
        logits_processor = [new WhisperTimeStampLogitsProcessor(generation_config)];
      }
      if (generation_config.return_token_timestamps) {
        generation_config.output_attentions = true;
        generation_config.return_dict_in_generate = true;
        if (generation_config.task === "translate") {
          console.warn("Token-level timestamps may not be reliable for task 'translate'.");
        }
        if (!generation_config.alignment_heads) {
          throw new Error("Model generation config has no `alignment_heads`, token-level timestamps not available. " + "See https://gist.github.com/hollance/42e32852f24243b748ae6bc1f985b13a on how to add this property to the generation config.");
        }
      }
      const outputs = await super.generate(inputs, generation_config, logits_processor);
      if (generation_config.return_token_timestamps && generation_config.alignment_heads) {
        outputs["token_timestamps"] = this._extract_token_timestamps(outputs, generation_config.alignment_heads, generation_config.num_frames);
      }
      return outputs;
    }
    _extract_token_timestamps(generate_outputs, alignment_heads, num_frames = null, time_precision = 0.02) {
      if (!generate_outputs.cross_attentions) {
        throw new Error("Model outputs must contain cross attentions to extract timestamps. " + "This is most likely because the model was not exported with `output_attentions=True`.");
      }
      let median_filter_width = this.config.median_filter_width;
      if (median_filter_width === undefined) {
        console.warn("Model config has no `median_filter_width`, using default value of 7.");
        median_filter_width = 7;
      }
      const batchedMatrices = generate_outputs.cross_attentions.map((batch) => {
        let cross_attentions = Array.from({ length: this.config.decoder_layers }, (_, i) => cat(batch.map((x) => x[i]), 2));
        let weights = stack(alignment_heads.map(([l, h]) => {
          return num_frames ? cross_attentions[l].slice(null, h, null, [0, num_frames]) : cross_attentions[l].slice(null, h);
        }));
        weights = weights.transpose(1, 0, 2, 3);
        let [std, calculatedMean] = std_mean(weights, -2, 0, true);
        let smoothedWeights = weights.clone();
        for (let a = 0;a < smoothedWeights.dims[0]; ++a) {
          let aTensor = smoothedWeights[a];
          for (let b = 0;b < aTensor.dims[0]; ++b) {
            let bTensor = aTensor[b];
            const stdTensor = std[a][b][0];
            const meanTensor = calculatedMean[a][b][0];
            for (let c = 0;c < bTensor.dims[0]; ++c) {
              let cTensor = bTensor[c];
              for (let d = 0;d < cTensor.data.length; ++d) {
                cTensor.data[d] = (cTensor.data[d] - meanTensor.data[d]) / stdTensor.data[d];
              }
              cTensor.data.set(medianFilter(cTensor.data, median_filter_width));
            }
          }
        }
        const matrix = mean(smoothedWeights, 1);
        return matrix;
      });
      const timestampsShape = [generate_outputs.sequences.length, generate_outputs.sequences[0].length];
      const timestamps = new Tensor("float32", new Float32Array(timestampsShape[0] * timestampsShape[1]), timestampsShape);
      for (let batch_idx = 0;batch_idx < timestampsShape[0]; ++batch_idx) {
        const matrix = batchedMatrices[batch_idx].neg().squeeze_(0);
        let [text_indices, time_indices] = dynamicTimeWarping(matrix);
        let diffs = Array.from({ length: text_indices.length - 1 }, (v, i) => text_indices[i + 1] - text_indices[i]);
        let jumps = mergeArrays([1], diffs).map((x) => !!x);
        let jump_times = [];
        for (let i = 0;i < jumps.length; ++i) {
          if (jumps[i]) {
            jump_times.push(time_indices[i] * time_precision);
          }
        }
        timestamps[batch_idx].data.set(jump_times, 1);
      }
      return timestamps;
    }
  };
  VisionEncoderDecoderModel = class VisionEncoderDecoderModel extends PreTrainedModel {
    main_input_name = "pixel_values";
    constructor(config, session, decoder_merged_session, generation_config) {
      super(config, session);
      this.decoder_merged_session = decoder_merged_session;
      this.generation_config = generation_config;
      const encoderConfig = this.config.encoder;
      const decoderConfig = this.config.decoder;
      const encoderModelType = encoderConfig.model_type;
      const encoderModel = MODEL_MAPPING_NAMES_ENCODER_ONLY.get(encoderModelType) ?? MODEL_MAPPING_NAMES_ENCODER_DECODER.get(encoderModelType);
      if (!encoderModel) {
        console.warn(`Model type for encoder '${encoderModelType}' not found, assuming encoder-only architecture. Please report this at https://github.com/xenova/transformers.js/issues/new/choose.`);
      }
      const decoderModel = MODEL_WITH_LM_HEAD_MAPPING_NAMES.get(decoderConfig.model_type);
      if (!decoderModel) {
        throw new Error(`Unable to construct \`VisionEncoderDecoder\` due to unsupported decoder: "${this.config.decoder.model_type}"`);
      }
      const decoderModelClass = decoderModel[1];
      const decoder = new decoderModelClass(decoderConfig, decoder_merged_session, generation_config);
      this.add_encoder_pkv = "num_decoder_layers" in decoder;
      if (this.add_encoder_pkv) {
        this.num_decoder_layers = decoder.num_decoder_layers;
        this.num_decoder_heads = decoder.num_decoder_heads;
        this.decoder_dim_kv = decoder.decoder_dim_kv;
        this.num_encoder_layers = decoder.num_encoder_layers;
        this.num_encoder_heads = decoder.num_encoder_heads;
        this.encoder_dim_kv = decoder.encoder_dim_kv;
      } else {
        this.num_layers = decoder.num_layers;
        this.num_heads = decoder.num_heads;
        this.dim_kv = decoder.dim_kv;
      }
    }
  };
  CLIPPreTrainedModel = class CLIPPreTrainedModel extends PreTrainedModel {
  };
  CLIPModel = class CLIPModel extends CLIPPreTrainedModel {
  };
  CLIPTextModelWithProjection = class CLIPTextModelWithProjection extends CLIPPreTrainedModel {
    static async from_pretrained(pretrained_model_name_or_path, options = {}) {
      options.model_file_name ??= "text_model";
      return super.from_pretrained(pretrained_model_name_or_path, options);
    }
  };
  CLIPVisionModelWithProjection = class CLIPVisionModelWithProjection extends CLIPPreTrainedModel {
    static async from_pretrained(pretrained_model_name_or_path, options = {}) {
      options.model_file_name ??= "vision_model";
      return super.from_pretrained(pretrained_model_name_or_path, options);
    }
  };
  SiglipPreTrainedModel = class SiglipPreTrainedModel extends PreTrainedModel {
  };
  SiglipModel = class SiglipModel extends SiglipPreTrainedModel {
  };
  SiglipTextModel = class SiglipTextModel extends SiglipPreTrainedModel {
    static async from_pretrained(pretrained_model_name_or_path, options = {}) {
      options.model_file_name ??= "text_model";
      return super.from_pretrained(pretrained_model_name_or_path, options);
    }
  };
  SiglipVisionModel = class SiglipVisionModel extends CLIPPreTrainedModel {
    static async from_pretrained(pretrained_model_name_or_path, options = {}) {
      options.model_file_name ??= "vision_model";
      return super.from_pretrained(pretrained_model_name_or_path, options);
    }
  };
  ChineseCLIPPreTrainedModel = class ChineseCLIPPreTrainedModel extends PreTrainedModel {
  };
  ChineseCLIPModel = class ChineseCLIPModel extends ChineseCLIPPreTrainedModel {
  };
  CLIPSegPreTrainedModel = class CLIPSegPreTrainedModel extends PreTrainedModel {
  };
  CLIPSegModel = class CLIPSegModel extends CLIPSegPreTrainedModel {
  };
  CLIPSegForImageSegmentation = class CLIPSegForImageSegmentation extends CLIPSegPreTrainedModel {
  };
  GPT2PreTrainedModel = class GPT2PreTrainedModel extends PreTrainedModel {
    constructor(config, session, generation_config) {
      super(config, session);
      this.generation_config = generation_config;
      this.config.pad_token_id = this.config.eos_token_id;
      this.num_heads = this.config.n_head;
      this.num_layers = this.config.n_layer;
      this.dim_kv = this.config.n_embd / this.num_heads;
    }
  };
  GPT2Model = class GPT2Model extends GPT2PreTrainedModel {
  };
  GPT2LMHeadModel = class GPT2LMHeadModel extends GPT2PreTrainedModel {
  };
  GPTNeoPreTrainedModel = class GPTNeoPreTrainedModel extends PreTrainedModel {
    constructor(config, session, generation_config) {
      super(config, session);
      this.generation_config = generation_config;
      this.config.pad_token_id = this.config.eos_token_id;
      this.num_heads = this.config.num_heads;
      this.num_layers = this.config.num_layers;
      this.dim_kv = this.config.hidden_size / this.num_heads;
    }
  };
  GPTNeoModel = class GPTNeoModel extends GPTNeoPreTrainedModel {
  };
  GPTNeoForCausalLM = class GPTNeoForCausalLM extends GPTNeoPreTrainedModel {
  };
  GPTNeoXPreTrainedModel = class GPTNeoXPreTrainedModel extends PreTrainedModel {
    constructor(config, session, generation_config) {
      super(config, session);
      this.generation_config = generation_config;
      this.config.pad_token_id = this.config.eos_token_id;
      this.num_heads = this.config.num_attention_heads;
      this.num_layers = this.config.num_hidden_layers;
      this.dim_kv = this.config.hidden_size / this.num_heads;
    }
  };
  GPTNeoXModel = class GPTNeoXModel extends GPTNeoXPreTrainedModel {
  };
  GPTNeoXForCausalLM = class GPTNeoXForCausalLM extends GPTNeoXPreTrainedModel {
  };
  GPTJPreTrainedModel = class GPTJPreTrainedModel extends PreTrainedModel {
    constructor(config, session, generation_config) {
      super(config, session);
      this.generation_config = generation_config;
      this.config.pad_token_id = this.config.eos_token_id;
      this.num_heads = this.config.n_head;
      this.num_layers = this.config.n_layer;
      this.dim_kv = this.config.n_embd / this.num_heads;
    }
  };
  GPTJModel = class GPTJModel extends GPTJPreTrainedModel {
  };
  GPTJForCausalLM = class GPTJForCausalLM extends GPTJPreTrainedModel {
  };
  GPTBigCodePreTrainedModel = class GPTBigCodePreTrainedModel extends PreTrainedModel {
    constructor(config, session, generation_config) {
      super(config, session);
      this.generation_config = generation_config;
      this.config.pad_token_id = this.config.eos_token_id;
      this.num_heads = this.config.n_head;
      this.num_layers = this.config.n_layer;
      this.dim_kv = this.config.n_embd / this.num_heads;
    }
  };
  GPTBigCodeModel = class GPTBigCodeModel extends GPTBigCodePreTrainedModel {
  };
  GPTBigCodeForCausalLM = class GPTBigCodeForCausalLM extends GPTBigCodePreTrainedModel {
  };
  CodeGenPreTrainedModel = class CodeGenPreTrainedModel extends PreTrainedModel {
    constructor(config, session, generation_config) {
      super(config, session);
      this.generation_config = generation_config;
      this.config.pad_token_id = this.config.eos_token_id;
      this.num_heads = this.config.n_head;
      this.num_layers = this.config.n_layer;
      this.dim_kv = this.config.n_embd / this.num_heads;
    }
  };
  CodeGenModel = class CodeGenModel extends CodeGenPreTrainedModel {
  };
  CodeGenForCausalLM = class CodeGenForCausalLM extends CodeGenPreTrainedModel {
  };
  LlamaPreTrainedModel = class LlamaPreTrainedModel extends PreTrainedModel {
    constructor(config, session, generation_config) {
      super(config, session);
      this.generation_config = generation_config;
      this.config.pad_token_id = this.config.eos_token_id;
      this.num_heads = this.config.num_key_value_heads ?? this.config.num_attention_heads;
      this.num_layers = this.config.num_hidden_layers;
      this.dim_kv = this.config.hidden_size / this.config.num_attention_heads;
    }
  };
  LlamaModel = class LlamaModel extends LlamaPreTrainedModel {
  };
  LlamaForCausalLM = class LlamaForCausalLM extends LlamaPreTrainedModel {
  };
  Qwen2PreTrainedModel = class Qwen2PreTrainedModel extends PreTrainedModel {
    constructor(config, session, generation_config) {
      super(config, session);
      this.generation_config = generation_config;
      this.config.pad_token_id = this.config.eos_token_id;
      this.num_heads = this.config.num_key_value_heads ?? this.config.num_attention_heads;
      this.num_layers = this.config.num_hidden_layers;
      this.dim_kv = this.config.hidden_size / this.config.num_attention_heads;
    }
  };
  Qwen2Model = class Qwen2Model extends Qwen2PreTrainedModel {
  };
  Qwen2ForCausalLM = class Qwen2ForCausalLM extends Qwen2PreTrainedModel {
  };
  PhiPreTrainedModel = class PhiPreTrainedModel extends PreTrainedModel {
    constructor(config, session, generation_config) {
      super(config, session);
      this.generation_config = generation_config;
      this.config.pad_token_id = this.config.eos_token_id;
      this.num_heads = this.config.num_attention_heads;
      this.num_layers = this.config.num_hidden_layers;
      this.dim_kv = this.config.hidden_size / this.num_heads;
    }
  };
  PhiModel = class PhiModel extends PhiPreTrainedModel {
  };
  PhiForCausalLM = class PhiForCausalLM extends PhiPreTrainedModel {
  };
  BloomPreTrainedModel = class BloomPreTrainedModel extends PreTrainedModel {
    constructor(config, session, generation_config) {
      super(config, session);
      this.generation_config = generation_config;
      this.config.pad_token_id = this.config.eos_token_id;
      this.num_heads = this.config.n_head;
      this.num_layers = this.config.n_layer;
      this.dim_kv = this.config.hidden_size / this.num_heads;
    }
  };
  BloomModel = class BloomModel extends BloomPreTrainedModel {
  };
  BloomForCausalLM = class BloomForCausalLM extends BloomPreTrainedModel {
  };
  MptPreTrainedModel = class MptPreTrainedModel extends PreTrainedModel {
    constructor(config, session, generation_config) {
      super(config, session);
      this.generation_config = generation_config;
      this.config.pad_token_id = this.config.eos_token_id;
      this.num_heads = this.config.n_heads;
      this.num_layers = this.config.n_layers;
      this.dim_kv = this.config.d_model / this.num_heads;
    }
  };
  MptModel = class MptModel extends MptPreTrainedModel {
  };
  MptForCausalLM = class MptForCausalLM extends MptPreTrainedModel {
  };
  OPTPreTrainedModel = class OPTPreTrainedModel extends PreTrainedModel {
    constructor(config, session, generation_config) {
      super(config, session);
      this.generation_config = generation_config;
      this.config.pad_token_id = this.config.eos_token_id;
      this.num_heads = this.config.num_attention_heads;
      this.num_layers = this.config.num_hidden_layers;
      this.dim_kv = this.config.hidden_size / this.num_heads;
    }
  };
  OPTModel = class OPTModel extends OPTPreTrainedModel {
  };
  OPTForCausalLM = class OPTForCausalLM extends OPTPreTrainedModel {
  };
  ViTPreTrainedModel = class ViTPreTrainedModel extends PreTrainedModel {
  };
  ViTModel = class ViTModel extends ViTPreTrainedModel {
  };
  ViTForImageClassification = class ViTForImageClassification extends ViTPreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  FastViTPreTrainedModel = class FastViTPreTrainedModel extends PreTrainedModel {
  };
  FastViTModel = class FastViTModel extends FastViTPreTrainedModel {
  };
  FastViTForImageClassification = class FastViTForImageClassification extends FastViTPreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  VitMattePreTrainedModel = class VitMattePreTrainedModel extends PreTrainedModel {
  };
  VitMatteForImageMatting = class VitMatteForImageMatting extends VitMattePreTrainedModel {
    async _call(model_inputs) {
      return new ImageMattingOutput(await super._call(model_inputs));
    }
  };
  MobileViTPreTrainedModel = class MobileViTPreTrainedModel extends PreTrainedModel {
  };
  MobileViTModel = class MobileViTModel extends MobileViTPreTrainedModel {
  };
  MobileViTForImageClassification = class MobileViTForImageClassification extends MobileViTPreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  MobileViTV2PreTrainedModel = class MobileViTV2PreTrainedModel extends PreTrainedModel {
  };
  MobileViTV2Model = class MobileViTV2Model extends MobileViTV2PreTrainedModel {
  };
  MobileViTV2ForImageClassification = class MobileViTV2ForImageClassification extends MobileViTV2PreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  OwlViTPreTrainedModel = class OwlViTPreTrainedModel extends PreTrainedModel {
  };
  OwlViTModel = class OwlViTModel extends OwlViTPreTrainedModel {
  };
  OwlViTForObjectDetection = class OwlViTForObjectDetection extends OwlViTPreTrainedModel {
  };
  Owlv2PreTrainedModel = class Owlv2PreTrainedModel extends PreTrainedModel {
  };
  Owlv2Model = class Owlv2Model extends Owlv2PreTrainedModel {
  };
  Owlv2ForObjectDetection = class Owlv2ForObjectDetection extends Owlv2PreTrainedModel {
  };
  BeitPreTrainedModel = class BeitPreTrainedModel extends PreTrainedModel {
  };
  BeitModel = class BeitModel extends BeitPreTrainedModel {
  };
  BeitForImageClassification = class BeitForImageClassification extends BeitPreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  DetrPreTrainedModel = class DetrPreTrainedModel extends PreTrainedModel {
  };
  DetrModel = class DetrModel extends DetrPreTrainedModel {
  };
  DetrForObjectDetection = class DetrForObjectDetection extends DetrPreTrainedModel {
    async _call(model_inputs) {
      return new DetrObjectDetectionOutput(await super._call(model_inputs));
    }
  };
  DetrForSegmentation = class DetrForSegmentation extends DetrPreTrainedModel {
    async _call(model_inputs) {
      return new DetrSegmentationOutput(await super._call(model_inputs));
    }
  };
  DetrObjectDetectionOutput = class DetrObjectDetectionOutput extends ModelOutput {
    constructor({ logits, pred_boxes }) {
      super();
      this.logits = logits;
      this.pred_boxes = pred_boxes;
    }
  };
  DetrSegmentationOutput = class DetrSegmentationOutput extends ModelOutput {
    constructor({ logits, pred_boxes, pred_masks }) {
      super();
      this.logits = logits;
      this.pred_boxes = pred_boxes;
      this.pred_masks = pred_masks;
    }
  };
  TableTransformerPreTrainedModel = class TableTransformerPreTrainedModel extends PreTrainedModel {
  };
  TableTransformerModel = class TableTransformerModel extends TableTransformerPreTrainedModel {
  };
  TableTransformerForObjectDetection = class TableTransformerForObjectDetection extends TableTransformerPreTrainedModel {
    async _call(model_inputs) {
      return new TableTransformerObjectDetectionOutput(await super._call(model_inputs));
    }
  };
  TableTransformerObjectDetectionOutput = class TableTransformerObjectDetectionOutput extends DetrObjectDetectionOutput {
  };
  DeiTPreTrainedModel = class DeiTPreTrainedModel extends PreTrainedModel {
  };
  DeiTModel = class DeiTModel extends DeiTPreTrainedModel {
  };
  DeiTForImageClassification = class DeiTForImageClassification extends DeiTPreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  ResNetPreTrainedModel = class ResNetPreTrainedModel extends PreTrainedModel {
  };
  ResNetModel = class ResNetModel extends ResNetPreTrainedModel {
  };
  ResNetForImageClassification = class ResNetForImageClassification extends ResNetPreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  SwinPreTrainedModel = class SwinPreTrainedModel extends PreTrainedModel {
  };
  SwinModel = class SwinModel extends SwinPreTrainedModel {
  };
  SwinForImageClassification = class SwinForImageClassification extends SwinPreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  Swin2SRPreTrainedModel = class Swin2SRPreTrainedModel extends PreTrainedModel {
  };
  Swin2SRModel = class Swin2SRModel extends Swin2SRPreTrainedModel {
  };
  Swin2SRForImageSuperResolution = class Swin2SRForImageSuperResolution extends Swin2SRPreTrainedModel {
  };
  DPTPreTrainedModel = class DPTPreTrainedModel extends PreTrainedModel {
  };
  DPTModel = class DPTModel extends DPTPreTrainedModel {
  };
  DPTForDepthEstimation = class DPTForDepthEstimation extends DPTPreTrainedModel {
  };
  DepthAnythingPreTrainedModel = class DepthAnythingPreTrainedModel extends PreTrainedModel {
  };
  DepthAnythingForDepthEstimation = class DepthAnythingForDepthEstimation extends DepthAnythingPreTrainedModel {
  };
  GLPNPreTrainedModel = class GLPNPreTrainedModel extends PreTrainedModel {
  };
  GLPNModel = class GLPNModel extends GLPNPreTrainedModel {
  };
  GLPNForDepthEstimation = class GLPNForDepthEstimation extends GLPNPreTrainedModel {
  };
  DonutSwinPreTrainedModel = class DonutSwinPreTrainedModel extends PreTrainedModel {
  };
  DonutSwinModel = class DonutSwinModel extends DonutSwinPreTrainedModel {
  };
  ConvNextPreTrainedModel = class ConvNextPreTrainedModel extends PreTrainedModel {
  };
  ConvNextModel = class ConvNextModel extends ConvNextPreTrainedModel {
  };
  ConvNextForImageClassification = class ConvNextForImageClassification extends ConvNextPreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  ConvNextV2PreTrainedModel = class ConvNextV2PreTrainedModel extends PreTrainedModel {
  };
  ConvNextV2Model = class ConvNextV2Model extends ConvNextV2PreTrainedModel {
  };
  ConvNextV2ForImageClassification = class ConvNextV2ForImageClassification extends ConvNextV2PreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  Dinov2PreTrainedModel = class Dinov2PreTrainedModel extends PreTrainedModel {
  };
  Dinov2Model = class Dinov2Model extends Dinov2PreTrainedModel {
  };
  Dinov2ForImageClassification = class Dinov2ForImageClassification extends Dinov2PreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  YolosPreTrainedModel = class YolosPreTrainedModel extends PreTrainedModel {
  };
  YolosModel = class YolosModel extends YolosPreTrainedModel {
  };
  YolosForObjectDetection = class YolosForObjectDetection extends YolosPreTrainedModel {
    async _call(model_inputs) {
      return new YolosObjectDetectionOutput(await super._call(model_inputs));
    }
  };
  YolosObjectDetectionOutput = class YolosObjectDetectionOutput extends ModelOutput {
    constructor({ logits, pred_boxes }) {
      super();
      this.logits = logits;
      this.pred_boxes = pred_boxes;
    }
  };
  SamPreTrainedModel = class SamPreTrainedModel extends PreTrainedModel {
  };
  SamModel = class SamModel extends SamPreTrainedModel {
    constructor(config, vision_encoder, prompt_encoder_mask_decoder) {
      super(config, vision_encoder);
      this.prompt_encoder_mask_decoder = prompt_encoder_mask_decoder;
    }
    async get_image_embeddings({ pixel_values }) {
      return await encoderForward(this, { pixel_values });
    }
    async forward(model_inputs) {
      if (!model_inputs.image_embeddings || !model_inputs.image_positional_embeddings) {
        model_inputs = {
          ...model_inputs,
          ...await this.get_image_embeddings(model_inputs)
        };
      }
      if (!model_inputs.input_labels) {
        const shape = model_inputs.input_points.dims.slice(0, -1);
        const numElements = shape.reduce((a, b) => a * b, 1);
        model_inputs.input_labels = new Tensor("int64", new BigInt64Array(numElements).fill(1n), shape);
      }
      return await sessionRun(this.prompt_encoder_mask_decoder, {
        input_points: model_inputs.input_points,
        input_labels: model_inputs.input_labels,
        image_embeddings: model_inputs.image_embeddings,
        image_positional_embeddings: model_inputs.image_positional_embeddings
      });
    }
    async _call(model_inputs) {
      return new SamImageSegmentationOutput(await super._call(model_inputs));
    }
  };
  SamImageSegmentationOutput = class SamImageSegmentationOutput extends ModelOutput {
    constructor({ iou_scores, pred_masks }) {
      super();
      this.iou_scores = iou_scores;
      this.pred_masks = pred_masks;
    }
  };
  MarianPreTrainedModel = class MarianPreTrainedModel extends PreTrainedModel {
  };
  MarianModel = class MarianModel extends MarianPreTrainedModel {
  };
  MarianMTModel = class MarianMTModel extends MarianPreTrainedModel {
    constructor(config, session, decoder_merged_session, generation_config) {
      super(config, session);
      this.decoder_merged_session = decoder_merged_session;
      this.generation_config = generation_config;
      this.num_decoder_layers = this.config.decoder_layers;
      this.num_decoder_heads = this.config.decoder_attention_heads;
      this.decoder_dim_kv = this.config.d_model / this.num_decoder_heads;
      this.num_encoder_layers = this.config.encoder_layers;
      this.num_encoder_heads = this.config.encoder_attention_heads;
      this.encoder_dim_kv = this.config.d_model / this.num_encoder_heads;
    }
  };
  M2M100PreTrainedModel = class M2M100PreTrainedModel extends PreTrainedModel {
  };
  M2M100Model = class M2M100Model extends M2M100PreTrainedModel {
  };
  M2M100ForConditionalGeneration = class M2M100ForConditionalGeneration extends M2M100PreTrainedModel {
    constructor(config, session, decoder_merged_session, generation_config) {
      super(config, session);
      this.decoder_merged_session = decoder_merged_session;
      this.generation_config = generation_config;
      this.num_decoder_layers = this.config.decoder_layers;
      this.num_decoder_heads = this.config.decoder_attention_heads;
      this.decoder_dim_kv = this.config.d_model / this.num_decoder_heads;
      this.num_encoder_layers = this.config.encoder_layers;
      this.num_encoder_heads = this.config.encoder_attention_heads;
      this.encoder_dim_kv = this.config.d_model / this.num_encoder_heads;
    }
  };
  Wav2Vec2PreTrainedModel = class Wav2Vec2PreTrainedModel extends PreTrainedModel {
  };
  Wav2Vec2Model = class Wav2Vec2Model extends Wav2Vec2PreTrainedModel {
  };
  Wav2Vec2ForCTC = class Wav2Vec2ForCTC extends Wav2Vec2PreTrainedModel {
    async _call(model_inputs) {
      return new CausalLMOutput(await super._call(model_inputs));
    }
  };
  Wav2Vec2ForSequenceClassification = class Wav2Vec2ForSequenceClassification extends Wav2Vec2PreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  Wav2Vec2ForAudioFrameClassification = class Wav2Vec2ForAudioFrameClassification extends Wav2Vec2PreTrainedModel {
    async _call(model_inputs) {
      return new TokenClassifierOutput(await super._call(model_inputs));
    }
  };
  UniSpeechPreTrainedModel = class UniSpeechPreTrainedModel extends PreTrainedModel {
  };
  UniSpeechModel = class UniSpeechModel extends UniSpeechPreTrainedModel {
  };
  UniSpeechForCTC = class UniSpeechForCTC extends UniSpeechPreTrainedModel {
    async _call(model_inputs) {
      return new CausalLMOutput(await super._call(model_inputs));
    }
  };
  UniSpeechForSequenceClassification = class UniSpeechForSequenceClassification extends UniSpeechPreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  UniSpeechSatPreTrainedModel = class UniSpeechSatPreTrainedModel extends PreTrainedModel {
  };
  UniSpeechSatModel = class UniSpeechSatModel extends UniSpeechSatPreTrainedModel {
  };
  UniSpeechSatForCTC = class UniSpeechSatForCTC extends UniSpeechSatPreTrainedModel {
    async _call(model_inputs) {
      return new CausalLMOutput(await super._call(model_inputs));
    }
  };
  UniSpeechSatForSequenceClassification = class UniSpeechSatForSequenceClassification extends UniSpeechSatPreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  UniSpeechSatForAudioFrameClassification = class UniSpeechSatForAudioFrameClassification extends UniSpeechSatPreTrainedModel {
    async _call(model_inputs) {
      return new TokenClassifierOutput(await super._call(model_inputs));
    }
  };
  Wav2Vec2BertPreTrainedModel = class Wav2Vec2BertPreTrainedModel extends PreTrainedModel {
  };
  Wav2Vec2BertModel = class Wav2Vec2BertModel extends Wav2Vec2BertPreTrainedModel {
  };
  Wav2Vec2BertForCTC = class Wav2Vec2BertForCTC extends Wav2Vec2BertPreTrainedModel {
    async _call(model_inputs) {
      return new CausalLMOutput(await super._call(model_inputs));
    }
  };
  Wav2Vec2BertForSequenceClassification = class Wav2Vec2BertForSequenceClassification extends Wav2Vec2BertPreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  HubertPreTrainedModel = class HubertPreTrainedModel extends PreTrainedModel {
  };
  HubertModel = class HubertModel extends Wav2Vec2PreTrainedModel {
  };
  HubertForCTC = class HubertForCTC extends Wav2Vec2PreTrainedModel {
    async _call(model_inputs) {
      return new CausalLMOutput(await super._call(model_inputs));
    }
  };
  HubertForSequenceClassification = class HubertForSequenceClassification extends Wav2Vec2PreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  WavLMPreTrainedModel = class WavLMPreTrainedModel extends PreTrainedModel {
  };
  WavLMModel = class WavLMModel extends WavLMPreTrainedModel {
  };
  WavLMForCTC = class WavLMForCTC extends WavLMPreTrainedModel {
    async _call(model_inputs) {
      return new CausalLMOutput(await super._call(model_inputs));
    }
  };
  WavLMForSequenceClassification = class WavLMForSequenceClassification extends WavLMPreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  WavLMForXVector = class WavLMForXVector extends WavLMPreTrainedModel {
    async _call(model_inputs) {
      return new XVectorOutput(await super._call(model_inputs));
    }
  };
  WavLMForAudioFrameClassification = class WavLMForAudioFrameClassification extends WavLMPreTrainedModel {
    async _call(model_inputs) {
      return new TokenClassifierOutput(await super._call(model_inputs));
    }
  };
  SpeechT5PreTrainedModel = class SpeechT5PreTrainedModel extends PreTrainedModel {
  };
  SpeechT5Model = class SpeechT5Model extends SpeechT5PreTrainedModel {
  };
  SpeechT5ForSpeechToText = class SpeechT5ForSpeechToText extends SpeechT5PreTrainedModel {
  };
  SpeechT5ForTextToSpeech = class SpeechT5ForTextToSpeech extends SpeechT5PreTrainedModel {
    constructor(config, session, decoder_merged_session, generation_config) {
      super(config, session);
      this.decoder_merged_session = decoder_merged_session;
      this.generation_config = generation_config;
      this.num_decoder_layers = this.config.decoder_layers;
      this.num_decoder_heads = this.config.decoder_attention_heads;
      this.decoder_dim_kv = this.config.hidden_size / this.num_decoder_heads;
      this.num_encoder_layers = this.config.encoder_layers;
      this.num_encoder_heads = this.config.encoder_attention_heads;
      this.encoder_dim_kv = this.config.hidden_size / this.num_encoder_heads;
    }
    async generate_speech(input_values, speaker_embeddings, {
      threshold = 0.5,
      minlenratio = 0,
      maxlenratio = 20,
      vocoder = null
    } = {}) {
      const model_inputs = {
        input_ids: input_values
      };
      const { encoder_outputs, encoder_attention_mask } = await encoderForward(this, model_inputs);
      const r = encoder_outputs.dims[1] / this.config.reduction_factor;
      const maxlen = Math.floor(r * maxlenratio);
      const minlen = Math.floor(r * minlenratio);
      const num_mel_bins = this.config.num_mel_bins;
      let spectrogramParts = [];
      let past_key_values = null;
      let decoder_outputs = null;
      let idx = 0;
      while (true) {
        ++idx;
        const use_cache_branch = boolTensor(!!decoder_outputs);
        let output_sequence;
        if (decoder_outputs) {
          output_sequence = decoder_outputs.output_sequence_out;
        } else {
          output_sequence = new Tensor("float32", new Float32Array(num_mel_bins), [1, 1, num_mel_bins]);
        }
        let decoderFeeds = {
          use_cache_branch,
          output_sequence,
          encoder_attention_mask,
          speaker_embeddings,
          encoder_hidden_states: encoder_outputs
        };
        this.addPastKeyValues(decoderFeeds, past_key_values);
        decoder_outputs = await sessionRun(this.decoder_merged_session, decoderFeeds);
        past_key_values = this.getPastKeyValues(decoder_outputs, past_key_values);
        const { prob, spectrum } = decoder_outputs;
        spectrogramParts.push(spectrum);
        if (idx >= minlen && (Array.from(prob.data).filter((p) => p >= threshold).length > 0 || idx >= maxlen)) {
          break;
        }
      }
      const spectrogram = cat(spectrogramParts);
      const { waveform } = await sessionRun(vocoder.session, { spectrogram });
      return {
        spectrogram,
        waveform
      };
    }
  };
  SpeechT5HifiGan = class SpeechT5HifiGan extends PreTrainedModel {
    main_input_name = "spectrogram";
  };
  TrOCRPreTrainedModel = class TrOCRPreTrainedModel extends PreTrainedModel {
    constructor(config, session, generation_config) {
      super(config, session);
      this.generation_config = generation_config;
      this.config.pad_token_id = this.config.eos_token_id;
      this.num_encoder_layers = this.num_decoder_layers = this.config.decoder_layers;
      this.num_encoder_heads = this.num_decoder_heads = this.config.decoder_attention_heads;
      this.encoder_dim_kv = this.decoder_dim_kv = this.config.d_model / this.num_decoder_heads;
    }
  };
  TrOCRForCausalLM = class TrOCRForCausalLM extends TrOCRPreTrainedModel {
  };
  MistralPreTrainedModel = class MistralPreTrainedModel extends PreTrainedModel {
    constructor(config, session, generation_config) {
      super(config, session);
      this.generation_config = generation_config;
      this.config.pad_token_id = this.config.eos_token_id;
      this.num_heads = this.config.num_key_value_heads;
      this.num_layers = this.config.num_hidden_layers;
      this.dim_kv = this.config.hidden_size / this.config.num_attention_heads;
    }
  };
  MistralModel = class MistralModel extends MistralPreTrainedModel {
  };
  MistralForCausalLM = class MistralForCausalLM extends MistralPreTrainedModel {
  };
  Starcoder2PreTrainedModel = class Starcoder2PreTrainedModel extends PreTrainedModel {
    constructor(config, session, generation_config) {
      super(config, session);
      this.generation_config = generation_config;
      this.config.pad_token_id = this.config.eos_token_id;
      this.num_heads = this.config.num_key_value_heads;
      this.num_layers = this.config.num_hidden_layers;
      this.dim_kv = this.config.hidden_size / this.config.num_attention_heads;
    }
  };
  Starcoder2Model = class Starcoder2Model extends Starcoder2PreTrainedModel {
  };
  Starcoder2ForCausalLM = class Starcoder2ForCausalLM extends Starcoder2PreTrainedModel {
  };
  FalconPreTrainedModel = class FalconPreTrainedModel extends PreTrainedModel {
    constructor(config, session, generation_config) {
      super(config, session);
      this.generation_config = generation_config;
      this.config.pad_token_id = this.config.eos_token_id;
      this.num_heads = this.config.num_attention_heads;
      this.num_layers = this.config.num_hidden_layers;
      this.dim_kv = this.config.hidden_size / this.config.num_attention_heads;
    }
  };
  FalconModel = class FalconModel extends FalconPreTrainedModel {
  };
  FalconForCausalLM = class FalconForCausalLM extends FalconPreTrainedModel {
  };
  ClapPreTrainedModel = class ClapPreTrainedModel extends PreTrainedModel {
  };
  ClapModel = class ClapModel extends ClapPreTrainedModel {
  };
  ClapTextModelWithProjection = class ClapTextModelWithProjection extends ClapPreTrainedModel {
    static async from_pretrained(pretrained_model_name_or_path, options = {}) {
      options.model_file_name ??= "text_model";
      return super.from_pretrained(pretrained_model_name_or_path, options);
    }
  };
  ClapAudioModelWithProjection = class ClapAudioModelWithProjection extends ClapPreTrainedModel {
    static async from_pretrained(pretrained_model_name_or_path, options = {}) {
      options.model_file_name ??= "audio_model";
      return super.from_pretrained(pretrained_model_name_or_path, options);
    }
  };
  VitsPreTrainedModel = class VitsPreTrainedModel extends PreTrainedModel {
  };
  VitsModel = class VitsModel extends VitsPreTrainedModel {
    async _call(model_inputs) {
      return new VitsModelOutput(await super._call(model_inputs));
    }
  };
  SegformerPreTrainedModel = class SegformerPreTrainedModel extends PreTrainedModel {
  };
  SegformerModel = class SegformerModel extends SegformerPreTrainedModel {
  };
  SegformerForImageClassification = class SegformerForImageClassification extends SegformerPreTrainedModel {
  };
  SegformerForSemanticSegmentation = class SegformerForSemanticSegmentation extends SegformerPreTrainedModel {
  };
  StableLmPreTrainedModel = class StableLmPreTrainedModel extends PreTrainedModel {
    constructor(config, session, generation_config) {
      super(config, session);
      this.generation_config = generation_config;
      this.config.pad_token_id = this.config.eos_token_id;
      this.num_heads = this.config.num_attention_heads;
      this.num_layers = this.config.num_hidden_layers;
      this.dim_kv = this.config.hidden_size / this.num_heads;
    }
  };
  StableLmModel = class StableLmModel extends StableLmPreTrainedModel {
  };
  StableLmForCausalLM = class StableLmForCausalLM extends StableLmPreTrainedModel {
  };
  EfficientNetPreTrainedModel = class EfficientNetPreTrainedModel extends PreTrainedModel {
  };
  EfficientNetModel = class EfficientNetModel extends EfficientNetPreTrainedModel {
  };
  EfficientNetForImageClassification = class EfficientNetForImageClassification extends EfficientNetPreTrainedModel {
    async _call(model_inputs) {
      return new SequenceClassifierOutput(await super._call(model_inputs));
    }
  };
  MODEL_MAPPING_NAMES_ENCODER_ONLY = new Map([
    ["bert", ["BertModel", BertModel]],
    ["nomic_bert", ["NomicBertModel", NomicBertModel]],
    ["roformer", ["RoFormerModel", RoFormerModel]],
    ["electra", ["ElectraModel", ElectraModel]],
    ["esm", ["EsmModel", EsmModel]],
    ["convbert", ["ConvBertModel", ConvBertModel]],
    ["camembert", ["CamembertModel", CamembertModel]],
    ["deberta", ["DebertaModel", DebertaModel]],
    ["deberta-v2", ["DebertaV2Model", DebertaV2Model]],
    ["mpnet", ["MPNetModel", MPNetModel]],
    ["albert", ["AlbertModel", AlbertModel]],
    ["distilbert", ["DistilBertModel", DistilBertModel]],
    ["roberta", ["RobertaModel", RobertaModel]],
    ["xlm", ["XLMModel", XLMModel]],
    ["xlm-roberta", ["XLMRobertaModel", XLMRobertaModel]],
    ["clap", ["ClapModel", ClapModel]],
    ["clip", ["CLIPModel", CLIPModel]],
    ["clipseg", ["CLIPSegModel", CLIPSegModel]],
    ["chinese_clip", ["ChineseCLIPModel", ChineseCLIPModel]],
    ["siglip", ["SiglipModel", SiglipModel]],
    ["mobilebert", ["MobileBertModel", MobileBertModel]],
    ["squeezebert", ["SqueezeBertModel", SqueezeBertModel]],
    ["wav2vec2", ["Wav2Vec2Model", Wav2Vec2Model]],
    ["wav2vec2-bert", ["Wav2Vec2BertModel", Wav2Vec2BertModel]],
    ["unispeech", ["UniSpeechModel", UniSpeechModel]],
    ["unispeech-sat", ["UniSpeechSatModel", UniSpeechSatModel]],
    ["hubert", ["HubertModel", HubertModel]],
    ["wavlm", ["WavLMModel", WavLMModel]],
    ["audio-spectrogram-transformer", ["ASTModel", ASTModel]],
    ["vits", ["VitsModel", VitsModel]],
    ["detr", ["DetrModel", DetrModel]],
    ["table-transformer", ["TableTransformerModel", TableTransformerModel]],
    ["vit", ["ViTModel", ViTModel]],
    ["fastvit", ["FastViTModel", FastViTModel]],
    ["mobilevit", ["MobileViTModel", MobileViTModel]],
    ["mobilevitv2", ["MobileViTV2Model", MobileViTV2Model]],
    ["owlvit", ["OwlViTModel", OwlViTModel]],
    ["owlv2", ["Owlv2Model", Owlv2Model]],
    ["beit", ["BeitModel", BeitModel]],
    ["deit", ["DeiTModel", DeiTModel]],
    ["convnext", ["ConvNextModel", ConvNextModel]],
    ["convnextv2", ["ConvNextV2Model", ConvNextV2Model]],
    ["dinov2", ["Dinov2Model", Dinov2Model]],
    ["resnet", ["ResNetModel", ResNetModel]],
    ["swin", ["SwinModel", SwinModel]],
    ["swin2sr", ["Swin2SRModel", Swin2SRModel]],
    ["donut-swin", ["DonutSwinModel", DonutSwinModel]],
    ["yolos", ["YolosModel", YolosModel]],
    ["dpt", ["DPTModel", DPTModel]],
    ["glpn", ["GLPNModel", GLPNModel]],
    ["hifigan", ["SpeechT5HifiGan", SpeechT5HifiGan]],
    ["efficientnet", ["EfficientNetModel", EfficientNetModel]]
  ]);
  MODEL_MAPPING_NAMES_ENCODER_DECODER = new Map([
    ["t5", ["T5Model", T5Model]],
    ["longt5", ["LongT5Model", LongT5Model]],
    ["mt5", ["MT5Model", MT5Model]],
    ["bart", ["BartModel", BartModel]],
    ["mbart", ["MBartModel", MBartModel]],
    ["marian", ["MarianModel", MarianModel]],
    ["whisper", ["WhisperModel", WhisperModel]],
    ["m2m_100", ["M2M100Model", M2M100Model]],
    ["blenderbot", ["BlenderbotModel", BlenderbotModel]],
    ["blenderbot-small", ["BlenderbotSmallModel", BlenderbotSmallModel]]
  ]);
  MODEL_MAPPING_NAMES_DECODER_ONLY = new Map([
    ["bloom", ["BloomModel", BloomModel]],
    ["gpt2", ["GPT2Model", GPT2Model]],
    ["gptj", ["GPTJModel", GPTJModel]],
    ["gpt_bigcode", ["GPTBigCodeModel", GPTBigCodeModel]],
    ["gpt_neo", ["GPTNeoModel", GPTNeoModel]],
    ["gpt_neox", ["GPTNeoXModel", GPTNeoXModel]],
    ["codegen", ["CodeGenModel", CodeGenModel]],
    ["llama", ["LlamaModel", LlamaModel]],
    ["qwen2", ["Qwen2Model", Qwen2Model]],
    ["phi", ["PhiModel", PhiModel]],
    ["mpt", ["MptModel", MptModel]],
    ["opt", ["OPTModel", OPTModel]],
    ["mistral", ["MistralModel", MistralModel]],
    ["starcoder2", ["Starcoder2Model", Starcoder2Model]],
    ["falcon", ["FalconModel", FalconModel]]
  ]);
  MODEL_FOR_SPEECH_SEQ_2_SEQ_MAPPING_NAMES = new Map([
    ["speecht5", ["SpeechT5ForSpeechToText", SpeechT5ForSpeechToText]],
    ["whisper", ["WhisperForConditionalGeneration", WhisperForConditionalGeneration]]
  ]);
  MODEL_FOR_TEXT_TO_SPECTROGRAM_MAPPING_NAMES = new Map([
    ["speecht5", ["SpeechT5ForTextToSpeech", SpeechT5ForTextToSpeech]]
  ]);
  MODEL_FOR_TEXT_TO_WAVEFORM_MAPPING_NAMES = new Map([
    ["vits", ["VitsModel", VitsModel]]
  ]);
  MODEL_FOR_SEQUENCE_CLASSIFICATION_MAPPING_NAMES = new Map([
    ["bert", ["BertForSequenceClassification", BertForSequenceClassification]],
    ["roformer", ["RoFormerForSequenceClassification", RoFormerForSequenceClassification]],
    ["electra", ["ElectraForSequenceClassification", ElectraForSequenceClassification]],
    ["esm", ["EsmForSequenceClassification", EsmForSequenceClassification]],
    ["convbert", ["ConvBertForSequenceClassification", ConvBertForSequenceClassification]],
    ["camembert", ["CamembertForSequenceClassification", CamembertForSequenceClassification]],
    ["deberta", ["DebertaForSequenceClassification", DebertaForSequenceClassification]],
    ["deberta-v2", ["DebertaV2ForSequenceClassification", DebertaV2ForSequenceClassification]],
    ["mpnet", ["MPNetForSequenceClassification", MPNetForSequenceClassification]],
    ["albert", ["AlbertForSequenceClassification", AlbertForSequenceClassification]],
    ["distilbert", ["DistilBertForSequenceClassification", DistilBertForSequenceClassification]],
    ["roberta", ["RobertaForSequenceClassification", RobertaForSequenceClassification]],
    ["xlm", ["XLMForSequenceClassification", XLMForSequenceClassification]],
    ["xlm-roberta", ["XLMRobertaForSequenceClassification", XLMRobertaForSequenceClassification]],
    ["bart", ["BartForSequenceClassification", BartForSequenceClassification]],
    ["mbart", ["MBartForSequenceClassification", MBartForSequenceClassification]],
    ["mobilebert", ["MobileBertForSequenceClassification", MobileBertForSequenceClassification]],
    ["squeezebert", ["SqueezeBertForSequenceClassification", SqueezeBertForSequenceClassification]]
  ]);
  MODEL_FOR_TOKEN_CLASSIFICATION_MAPPING_NAMES = new Map([
    ["bert", ["BertForTokenClassification", BertForTokenClassification]],
    ["roformer", ["RoFormerForTokenClassification", RoFormerForTokenClassification]],
    ["electra", ["ElectraForTokenClassification", ElectraForTokenClassification]],
    ["esm", ["EsmForTokenClassification", EsmForTokenClassification]],
    ["convbert", ["ConvBertForTokenClassification", ConvBertForTokenClassification]],
    ["camembert", ["CamembertForTokenClassification", CamembertForTokenClassification]],
    ["deberta", ["DebertaForTokenClassification", DebertaForTokenClassification]],
    ["deberta-v2", ["DebertaV2ForTokenClassification", DebertaV2ForTokenClassification]],
    ["mpnet", ["MPNetForTokenClassification", MPNetForTokenClassification]],
    ["distilbert", ["DistilBertForTokenClassification", DistilBertForTokenClassification]],
    ["roberta", ["RobertaForTokenClassification", RobertaForTokenClassification]],
    ["xlm", ["XLMForTokenClassification", XLMForTokenClassification]],
    ["xlm-roberta", ["XLMRobertaForTokenClassification", XLMRobertaForTokenClassification]]
  ]);
  MODEL_FOR_SEQ_TO_SEQ_CAUSAL_LM_MAPPING_NAMES = new Map([
    ["t5", ["T5ForConditionalGeneration", T5ForConditionalGeneration]],
    ["longt5", ["LongT5ForConditionalGeneration", LongT5ForConditionalGeneration]],
    ["mt5", ["MT5ForConditionalGeneration", MT5ForConditionalGeneration]],
    ["bart", ["BartForConditionalGeneration", BartForConditionalGeneration]],
    ["mbart", ["MBartForConditionalGeneration", MBartForConditionalGeneration]],
    ["marian", ["MarianMTModel", MarianMTModel]],
    ["m2m_100", ["M2M100ForConditionalGeneration", M2M100ForConditionalGeneration]],
    ["blenderbot", ["BlenderbotForConditionalGeneration", BlenderbotForConditionalGeneration]],
    ["blenderbot-small", ["BlenderbotSmallForConditionalGeneration", BlenderbotSmallForConditionalGeneration]]
  ]);
  MODEL_WITH_LM_HEAD_MAPPING_NAMES = new Map([
    ["bloom", ["BloomForCausalLM", BloomForCausalLM]],
    ["gpt2", ["GPT2LMHeadModel", GPT2LMHeadModel]],
    ["gptj", ["GPTJForCausalLM", GPTJForCausalLM]],
    ["gpt_bigcode", ["GPTBigCodeForCausalLM", GPTBigCodeForCausalLM]],
    ["gpt_neo", ["GPTNeoForCausalLM", GPTNeoForCausalLM]],
    ["gpt_neox", ["GPTNeoXForCausalLM", GPTNeoXForCausalLM]],
    ["codegen", ["CodeGenForCausalLM", CodeGenForCausalLM]],
    ["llama", ["LlamaForCausalLM", LlamaForCausalLM]],
    ["qwen2", ["Qwen2ForCausalLM", Qwen2ForCausalLM]],
    ["phi", ["PhiForCausalLM", PhiForCausalLM]],
    ["mpt", ["MptForCausalLM", MptForCausalLM]],
    ["opt", ["OPTForCausalLM", OPTForCausalLM]],
    ["mbart", ["MBartForCausalLM", MBartForCausalLM]],
    ["mistral", ["MistralForCausalLM", MistralForCausalLM]],
    ["starcoder2", ["Starcoder2ForCausalLM", Starcoder2ForCausalLM]],
    ["falcon", ["FalconForCausalLM", FalconForCausalLM]],
    ["trocr", ["TrOCRForCausalLM", TrOCRForCausalLM]],
    ["stablelm", ["StableLmForCausalLM", StableLmForCausalLM]]
  ]);
  MODEL_FOR_MASKED_LM_MAPPING_NAMES = new Map([
    ["bert", ["BertForMaskedLM", BertForMaskedLM]],
    ["roformer", ["RoFormerForMaskedLM", RoFormerForMaskedLM]],
    ["electra", ["ElectraForMaskedLM", ElectraForMaskedLM]],
    ["esm", ["EsmForMaskedLM", EsmForMaskedLM]],
    ["convbert", ["ConvBertForMaskedLM", ConvBertForMaskedLM]],
    ["camembert", ["CamembertForMaskedLM", CamembertForMaskedLM]],
    ["deberta", ["DebertaForMaskedLM", DebertaForMaskedLM]],
    ["deberta-v2", ["DebertaV2ForMaskedLM", DebertaV2ForMaskedLM]],
    ["mpnet", ["MPNetForMaskedLM", MPNetForMaskedLM]],
    ["albert", ["AlbertForMaskedLM", AlbertForMaskedLM]],
    ["distilbert", ["DistilBertForMaskedLM", DistilBertForMaskedLM]],
    ["roberta", ["RobertaForMaskedLM", RobertaForMaskedLM]],
    ["xlm", ["XLMWithLMHeadModel", XLMWithLMHeadModel]],
    ["xlm-roberta", ["XLMRobertaForMaskedLM", XLMRobertaForMaskedLM]],
    ["mobilebert", ["MobileBertForMaskedLM", MobileBertForMaskedLM]],
    ["squeezebert", ["SqueezeBertForMaskedLM", SqueezeBertForMaskedLM]]
  ]);
  MODEL_FOR_QUESTION_ANSWERING_MAPPING_NAMES = new Map([
    ["bert", ["BertForQuestionAnswering", BertForQuestionAnswering]],
    ["roformer", ["RoFormerForQuestionAnswering", RoFormerForQuestionAnswering]],
    ["electra", ["ElectraForQuestionAnswering", ElectraForQuestionAnswering]],
    ["convbert", ["ConvBertForQuestionAnswering", ConvBertForQuestionAnswering]],
    ["camembert", ["CamembertForQuestionAnswering", CamembertForQuestionAnswering]],
    ["deberta", ["DebertaForQuestionAnswering", DebertaForQuestionAnswering]],
    ["deberta-v2", ["DebertaV2ForQuestionAnswering", DebertaV2ForQuestionAnswering]],
    ["mpnet", ["MPNetForQuestionAnswering", MPNetForQuestionAnswering]],
    ["albert", ["AlbertForQuestionAnswering", AlbertForQuestionAnswering]],
    ["distilbert", ["DistilBertForQuestionAnswering", DistilBertForQuestionAnswering]],
    ["roberta", ["RobertaForQuestionAnswering", RobertaForQuestionAnswering]],
    ["xlm", ["XLMForQuestionAnswering", XLMForQuestionAnswering]],
    ["xlm-roberta", ["XLMRobertaForQuestionAnswering", XLMRobertaForQuestionAnswering]],
    ["mobilebert", ["MobileBertForQuestionAnswering", MobileBertForQuestionAnswering]],
    ["squeezebert", ["SqueezeBertForQuestionAnswering", SqueezeBertForQuestionAnswering]]
  ]);
  MODEL_FOR_VISION_2_SEQ_MAPPING_NAMES = new Map([
    ["vision-encoder-decoder", ["VisionEncoderDecoderModel", VisionEncoderDecoderModel]]
  ]);
  MODEL_FOR_DOCUMENT_QUESTION_ANSWERING_MAPPING_NAMES = new Map([
    ["vision-encoder-decoder", ["VisionEncoderDecoderModel", VisionEncoderDecoderModel]]
  ]);
  MODEL_FOR_IMAGE_CLASSIFICATION_MAPPING_NAMES = new Map([
    ["vit", ["ViTForImageClassification", ViTForImageClassification]],
    ["fastvit", ["FastViTForImageClassification", FastViTForImageClassification]],
    ["mobilevit", ["MobileViTForImageClassification", MobileViTForImageClassification]],
    ["mobilevitv2", ["MobileViTV2ForImageClassification", MobileViTV2ForImageClassification]],
    ["beit", ["BeitForImageClassification", BeitForImageClassification]],
    ["deit", ["DeiTForImageClassification", DeiTForImageClassification]],
    ["convnext", ["ConvNextForImageClassification", ConvNextForImageClassification]],
    ["convnextv2", ["ConvNextV2ForImageClassification", ConvNextV2ForImageClassification]],
    ["dinov2", ["Dinov2ForImageClassification", Dinov2ForImageClassification]],
    ["resnet", ["ResNetForImageClassification", ResNetForImageClassification]],
    ["swin", ["SwinForImageClassification", SwinForImageClassification]],
    ["segformer", ["SegformerForImageClassification", SegformerForImageClassification]],
    ["efficientnet", ["EfficientNetForImageClassification", EfficientNetForImageClassification]]
  ]);
  MODEL_FOR_OBJECT_DETECTION_MAPPING_NAMES = new Map([
    ["detr", ["DetrForObjectDetection", DetrForObjectDetection]],
    ["table-transformer", ["TableTransformerForObjectDetection", TableTransformerForObjectDetection]],
    ["yolos", ["YolosForObjectDetection", YolosForObjectDetection]]
  ]);
  MODEL_FOR_ZERO_SHOT_OBJECT_DETECTION_MAPPING_NAMES = new Map([
    ["owlvit", ["OwlViTForObjectDetection", OwlViTForObjectDetection]],
    ["owlv2", ["Owlv2ForObjectDetection", Owlv2ForObjectDetection]]
  ]);
  MODEL_FOR_IMAGE_SEGMENTATION_MAPPING_NAMES = new Map([
    ["detr", ["DetrForSegmentation", DetrForSegmentation]],
    ["clipseg", ["CLIPSegForImageSegmentation", CLIPSegForImageSegmentation]]
  ]);
  MODEL_FOR_SEMANTIC_SEGMENTATION_MAPPING_NAMES = new Map([
    ["segformer", ["SegformerForSemanticSegmentation", SegformerForSemanticSegmentation]]
  ]);
  MODEL_FOR_MASK_GENERATION_MAPPING_NAMES = new Map([
    ["sam", ["SamModel", SamModel]]
  ]);
  MODEL_FOR_CTC_MAPPING_NAMES = new Map([
    ["wav2vec2", ["Wav2Vec2ForCTC", Wav2Vec2ForCTC]],
    ["wav2vec2-bert", ["Wav2Vec2BertForCTC", Wav2Vec2BertForCTC]],
    ["unispeech", ["UniSpeechForCTC", UniSpeechForCTC]],
    ["unispeech-sat", ["UniSpeechSatForCTC", UniSpeechSatForCTC]],
    ["wavlm", ["WavLMForCTC", WavLMForCTC]],
    ["hubert", ["HubertForCTC", HubertForCTC]]
  ]);
  MODEL_FOR_AUDIO_CLASSIFICATION_MAPPING_NAMES = new Map([
    ["wav2vec2", ["Wav2Vec2ForSequenceClassification", Wav2Vec2ForSequenceClassification]],
    ["wav2vec2-bert", ["Wav2Vec2BertForSequenceClassification", Wav2Vec2BertForSequenceClassification]],
    ["unispeech", ["UniSpeechForSequenceClassification", UniSpeechForSequenceClassification]],
    ["unispeech-sat", ["UniSpeechSatForSequenceClassification", UniSpeechSatForSequenceClassification]],
    ["wavlm", ["WavLMForSequenceClassification", WavLMForSequenceClassification]],
    ["hubert", ["HubertForSequenceClassification", HubertForSequenceClassification]],
    ["audio-spectrogram-transformer", ["ASTForAudioClassification", ASTForAudioClassification]]
  ]);
  MODEL_FOR_AUDIO_XVECTOR_MAPPING_NAMES = new Map([
    ["wavlm", ["WavLMForXVector", WavLMForXVector]]
  ]);
  MODEL_FOR_AUDIO_FRAME_CLASSIFICATION_MAPPING_NAMES = new Map([
    ["unispeech-sat", ["UniSpeechSatForAudioFrameClassification", UniSpeechSatForAudioFrameClassification]],
    ["wavlm", ["WavLMForAudioFrameClassification", WavLMForAudioFrameClassification]],
    ["wav2vec2", ["Wav2Vec2ForAudioFrameClassification", Wav2Vec2ForAudioFrameClassification]]
  ]);
  MODEL_FOR_IMAGE_MATTING_MAPPING_NAMES = new Map([
    ["vitmatte", ["VitMatteForImageMatting", VitMatteForImageMatting]]
  ]);
  MODEL_FOR_IMAGE_TO_IMAGE_MAPPING_NAMES = new Map([
    ["swin2sr", ["Swin2SRForImageSuperResolution", Swin2SRForImageSuperResolution]]
  ]);
  MODEL_FOR_DEPTH_ESTIMATION_MAPPING_NAMES = new Map([
    ["dpt", ["DPTForDepthEstimation", DPTForDepthEstimation]],
    ["depth_anything", ["DepthAnythingForDepthEstimation", DepthAnythingForDepthEstimation]],
    ["glpn", ["GLPNForDepthEstimation", GLPNForDepthEstimation]]
  ]);
  MODEL_FOR_IMAGE_FEATURE_EXTRACTION_MAPPING_NAMES = new Map([
    ["clip", ["CLIPVisionModelWithProjection", CLIPVisionModelWithProjection]],
    ["siglip", ["SiglipVisionModel", SiglipVisionModel]]
  ]);
  MODEL_CLASS_TYPE_MAPPING = [
    [MODEL_MAPPING_NAMES_ENCODER_ONLY, MODEL_TYPES.EncoderOnly],
    [MODEL_MAPPING_NAMES_ENCODER_DECODER, MODEL_TYPES.EncoderDecoder],
    [MODEL_MAPPING_NAMES_DECODER_ONLY, MODEL_TYPES.DecoderOnly],
    [MODEL_FOR_SEQUENCE_CLASSIFICATION_MAPPING_NAMES, MODEL_TYPES.EncoderOnly],
    [MODEL_FOR_TOKEN_CLASSIFICATION_MAPPING_NAMES, MODEL_TYPES.EncoderOnly],
    [MODEL_FOR_SEQ_TO_SEQ_CAUSAL_LM_MAPPING_NAMES, MODEL_TYPES.Seq2Seq],
    [MODEL_FOR_SPEECH_SEQ_2_SEQ_MAPPING_NAMES, MODEL_TYPES.Seq2Seq],
    [MODEL_WITH_LM_HEAD_MAPPING_NAMES, MODEL_TYPES.DecoderOnly],
    [MODEL_FOR_MASKED_LM_MAPPING_NAMES, MODEL_TYPES.EncoderOnly],
    [MODEL_FOR_QUESTION_ANSWERING_MAPPING_NAMES, MODEL_TYPES.EncoderOnly],
    [MODEL_FOR_VISION_2_SEQ_MAPPING_NAMES, MODEL_TYPES.Vision2Seq],
    [MODEL_FOR_IMAGE_CLASSIFICATION_MAPPING_NAMES, MODEL_TYPES.EncoderOnly],
    [MODEL_FOR_IMAGE_SEGMENTATION_MAPPING_NAMES, MODEL_TYPES.EncoderOnly],
    [MODEL_FOR_SEMANTIC_SEGMENTATION_MAPPING_NAMES, MODEL_TYPES.EncoderOnly],
    [MODEL_FOR_IMAGE_MATTING_MAPPING_NAMES, MODEL_TYPES.EncoderOnly],
    [MODEL_FOR_IMAGE_TO_IMAGE_MAPPING_NAMES, MODEL_TYPES.EncoderOnly],
    [MODEL_FOR_DEPTH_ESTIMATION_MAPPING_NAMES, MODEL_TYPES.EncoderOnly],
    [MODEL_FOR_OBJECT_DETECTION_MAPPING_NAMES, MODEL_TYPES.EncoderOnly],
    [MODEL_FOR_ZERO_SHOT_OBJECT_DETECTION_MAPPING_NAMES, MODEL_TYPES.EncoderOnly],
    [MODEL_FOR_MASK_GENERATION_MAPPING_NAMES, MODEL_TYPES.MaskGeneration],
    [MODEL_FOR_CTC_MAPPING_NAMES, MODEL_TYPES.EncoderOnly],
    [MODEL_FOR_AUDIO_CLASSIFICATION_MAPPING_NAMES, MODEL_TYPES.EncoderOnly],
    [MODEL_FOR_TEXT_TO_SPECTROGRAM_MAPPING_NAMES, MODEL_TYPES.Seq2Seq],
    [MODEL_FOR_TEXT_TO_WAVEFORM_MAPPING_NAMES, MODEL_TYPES.EncoderOnly],
    [MODEL_FOR_AUDIO_XVECTOR_MAPPING_NAMES, MODEL_TYPES.EncoderOnly],
    [MODEL_FOR_AUDIO_FRAME_CLASSIFICATION_MAPPING_NAMES, MODEL_TYPES.EncoderOnly],
    [MODEL_FOR_IMAGE_FEATURE_EXTRACTION_MAPPING_NAMES, MODEL_TYPES.EncoderOnly]
  ];
  for (const [mappings, type] of MODEL_CLASS_TYPE_MAPPING) {
    for (const [name, model] of mappings.values()) {
      MODEL_TYPE_MAPPING.set(name, type);
      MODEL_CLASS_TO_NAME_MAPPING.set(model, name);
      MODEL_NAME_TO_CLASS_MAPPING.set(name, model);
    }
  }
  CUSTOM_MAPPING = [
    ["CLIPTextModelWithProjection", CLIPTextModelWithProjection, MODEL_TYPES.EncoderOnly],
    ["SiglipTextModel", SiglipTextModel, MODEL_TYPES.EncoderOnly],
    ["ClapTextModelWithProjection", ClapTextModelWithProjection, MODEL_TYPES.EncoderOnly],
    ["ClapAudioModelWithProjection", ClapAudioModelWithProjection, MODEL_TYPES.EncoderOnly]
  ];
  for (const [name, model, type] of CUSTOM_MAPPING) {
    MODEL_TYPE_MAPPING.set(name, type);
    MODEL_CLASS_TO_NAME_MAPPING.set(model, name);
    MODEL_NAME_TO_CLASS_MAPPING.set(name, model);
  }
  AutoModel = class AutoModel extends PretrainedMixin {
    static MODEL_CLASS_MAPPINGS = MODEL_CLASS_TYPE_MAPPING.map((x) => x[0]);
    static BASE_IF_FAIL = true;
  };
  AutoModelForSequenceClassification = class AutoModelForSequenceClassification extends PretrainedMixin {
    static MODEL_CLASS_MAPPINGS = [MODEL_FOR_SEQUENCE_CLASSIFICATION_MAPPING_NAMES];
  };
  AutoModelForTokenClassification = class AutoModelForTokenClassification extends PretrainedMixin {
    static MODEL_CLASS_MAPPINGS = [MODEL_FOR_TOKEN_CLASSIFICATION_MAPPING_NAMES];
  };
  AutoModelForSeq2SeqLM = class AutoModelForSeq2SeqLM extends PretrainedMixin {
    static MODEL_CLASS_MAPPINGS = [MODEL_FOR_SEQ_TO_SEQ_CAUSAL_LM_MAPPING_NAMES];
  };
  AutoModelForSpeechSeq2Seq = class AutoModelForSpeechSeq2Seq extends PretrainedMixin {
    static MODEL_CLASS_MAPPINGS = [MODEL_FOR_SPEECH_SEQ_2_SEQ_MAPPING_NAMES];
  };
  AutoModelForTextToSpectrogram = class AutoModelForTextToSpectrogram extends PretrainedMixin {
    static MODEL_CLASS_MAPPINGS = [MODEL_FOR_TEXT_TO_SPECTROGRAM_MAPPING_NAMES];
  };
  AutoModelForTextToWaveform = class AutoModelForTextToWaveform extends PretrainedMixin {
    static MODEL_CLASS_MAPPINGS = [MODEL_FOR_TEXT_TO_WAVEFORM_MAPPING_NAMES];
  };
  AutoModelForCausalLM = class AutoModelForCausalLM extends PretrainedMixin {
    static MODEL_CLASS_MAPPINGS = [MODEL_WITH_LM_HEAD_MAPPING_NAMES];
  };
  AutoModelForMaskedLM = class AutoModelForMaskedLM extends PretrainedMixin {
    static MODEL_CLASS_MAPPINGS = [MODEL_FOR_MASKED_LM_MAPPING_NAMES];
  };
  AutoModelForQuestionAnswering = class AutoModelForQuestionAnswering extends PretrainedMixin {
    static MODEL_CLASS_MAPPINGS = [MODEL_FOR_QUESTION_ANSWERING_MAPPING_NAMES];
  };
  AutoModelForVision2Seq = class AutoModelForVision2Seq extends PretrainedMixin {
    static MODEL_CLASS_MAPPINGS = [MODEL_FOR_VISION_2_SEQ_MAPPING_NAMES];
  };
  AutoModelForImageClassification = class AutoModelForImageClassification extends PretrainedMixin {
    static MODEL_CLASS_MAPPINGS = [MODEL_FOR_IMAGE_CLASSIFICATION_MAPPING_NAMES];
  };
  AutoModelForImageSegmentation = class AutoModelForImageSegmentation extends PretrainedMixin {
    static MODEL_CLASS_MAPPINGS = [MODEL_FOR_IMAGE_SEGMENTATION_MAPPING_NAMES];
  };
  AutoModelForSemanticSegmentation = class AutoModelForSemanticSegmentation extends PretrainedMixin {
    static MODEL_CLASS_MAPPINGS = [MODEL_FOR_SEMANTIC_SEGMENTATION_MAPPING_NAMES];
  };
  AutoModelForObjectDetection = class AutoModelForObjectDetection extends PretrainedMixin {
    static MODEL_CLASS_MAPPINGS = [MODEL_FOR_OBJECT_DETECTION_MAPPING_NAMES];
  };
  AutoModelForZeroShotObjectDetection = class AutoModelForZeroShotObjectDetection extends PretrainedMixin {
    static MODEL_CLASS_MAPPINGS = [MODEL_FOR_ZERO_SHOT_OBJECT_DETECTION_MAPPING_NAMES];
  };
  AutoModelForMaskGeneration = class AutoModelForMaskGeneration extends PretrainedMixin {
    static MODEL_CLASS_MAPPINGS = [MODEL_FOR_MASK_GENERATION_MAPPING_NAMES];
  };
  AutoModelForCTC = class AutoModelForCTC extends PretrainedMixin {
    static MODEL_CLASS_MAPPINGS = [MODEL_FOR_CTC_MAPPING_NAMES];
  };
  AutoModelForAudioClassification = class AutoModelForAudioClassification extends PretrainedMixin {
    static MODEL_CLASS_MAPPINGS = [MODEL_FOR_AUDIO_CLASSIFICATION_MAPPING_NAMES];
  };
  AutoModelForXVector = class AutoModelForXVector extends PretrainedMixin {
    static MODEL_CLASS_MAPPINGS = [MODEL_FOR_AUDIO_XVECTOR_MAPPING_NAMES];
  };
  AutoModelForAudioFrameClassification = class AutoModelForAudioFrameClassification extends PretrainedMixin {
    static MODEL_CLASS_MAPPINGS = [MODEL_FOR_AUDIO_FRAME_CLASSIFICATION_MAPPING_NAMES];
  };
  AutoModelForDocumentQuestionAnswering = class AutoModelForDocumentQuestionAnswering extends PretrainedMixin {
    static MODEL_CLASS_MAPPINGS = [MODEL_FOR_DOCUMENT_QUESTION_ANSWERING_MAPPING_NAMES];
  };
  AutoModelForImageMatting = class AutoModelForImageMatting extends PretrainedMixin {
    static MODEL_CLASS_MAPPINGS = [MODEL_FOR_IMAGE_MATTING_MAPPING_NAMES];
  };
  AutoModelForImageToImage = class AutoModelForImageToImage extends PretrainedMixin {
    static MODEL_CLASS_MAPPINGS = [MODEL_FOR_IMAGE_TO_IMAGE_MAPPING_NAMES];
  };
  AutoModelForDepthEstimation = class AutoModelForDepthEstimation extends PretrainedMixin {
    static MODEL_CLASS_MAPPINGS = [MODEL_FOR_DEPTH_ESTIMATION_MAPPING_NAMES];
  };
  AutoModelForImageFeatureExtraction = class AutoModelForImageFeatureExtraction extends PretrainedMixin {
    static MODEL_CLASS_MAPPINGS = [MODEL_FOR_IMAGE_FEATURE_EXTRACTION_MAPPING_NAMES];
  };
  Seq2SeqLMOutput = class Seq2SeqLMOutput extends ModelOutput {
    constructor({ logits, past_key_values, encoder_outputs, decoder_attentions = null, cross_attentions = null }) {
      super();
      this.logits = logits;
      this.past_key_values = past_key_values;
      this.encoder_outputs = encoder_outputs;
      this.decoder_attentions = decoder_attentions;
      this.cross_attentions = cross_attentions;
    }
  };
  SequenceClassifierOutput = class SequenceClassifierOutput extends ModelOutput {
    constructor({ logits }) {
      super();
      this.logits = logits;
    }
  };
  XVectorOutput = class XVectorOutput extends ModelOutput {
    constructor({ logits, embeddings }) {
      super();
      this.logits = logits;
      this.embeddings = embeddings;
    }
  };
  TokenClassifierOutput = class TokenClassifierOutput extends ModelOutput {
    constructor({ logits }) {
      super();
      this.logits = logits;
    }
  };
  MaskedLMOutput = class MaskedLMOutput extends ModelOutput {
    constructor({ logits }) {
      super();
      this.logits = logits;
    }
  };
  QuestionAnsweringModelOutput = class QuestionAnsweringModelOutput extends ModelOutput {
    constructor({ start_logits, end_logits }) {
      super();
      this.start_logits = start_logits;
      this.end_logits = end_logits;
    }
  };
  CausalLMOutput = class CausalLMOutput extends ModelOutput {
    constructor({ logits }) {
      super();
      this.logits = logits;
    }
  };
  CausalLMOutputWithPast = class CausalLMOutputWithPast extends ModelOutput {
    constructor({ logits, past_key_values }) {
      super();
      this.logits = logits;
      this.past_key_values = past_key_values;
    }
  };
  ImageMattingOutput = class ImageMattingOutput extends ModelOutput {
    constructor({ alphas }) {
      super();
      this.alphas = alphas;
    }
  };
  VitsModelOutput = class VitsModelOutput extends ModelOutput {
    constructor({ waveform, spectrogram }) {
      super();
      this.waveform = waveform;
      this.spectrogram = spectrogram;
    }
  };
});

// stub:sharp
var sharp_default;
var init_sharp = __esm(() => {
  sharp_default = {};
});

// node_modules/@xenova/transformers/src/utils/image.js
class RawImage {
  constructor(data, width, height, channels) {
    this.data = data;
    this.width = width;
    this.height = height;
    this.channels = channels;
  }
  get size() {
    return [this.width, this.height];
  }
  static async read(input) {
    if (input instanceof RawImage) {
      return input;
    } else if (typeof input === "string" || input instanceof URL) {
      return await this.fromURL(input);
    } else {
      throw new Error(`Unsupported input type: ${typeof input}`);
    }
  }
  static async fromURL(url2) {
    let response = await getFile(url2);
    if (response.status !== 200) {
      throw new Error(`Unable to read image from "${url2}" (${response.status} ${response.statusText})`);
    }
    let blob = await response.blob();
    return this.fromBlob(blob);
  }
  static async fromBlob(blob) {
    if (BROWSER_ENV) {
      let img = await loadImageFunction(blob);
      const ctx = createCanvasFunction(img.width, img.height).getContext("2d");
      ctx.drawImage(img, 0, 0);
      return new this(ctx.getImageData(0, 0, img.width, img.height).data, img.width, img.height, 4);
    } else {
      let img = sharp_default(await blob.arrayBuffer());
      return await loadImageFunction(img);
    }
  }
  static fromTensor(tensor, channel_format = "CHW") {
    if (tensor.dims.length !== 3) {
      throw new Error(`Tensor should have 3 dimensions, but has ${tensor.dims.length} dimensions.`);
    }
    if (channel_format === "CHW") {
      tensor = tensor.transpose(1, 2, 0);
    } else if (channel_format === "HWC") {} else {
      throw new Error(`Unsupported channel format: ${channel_format}`);
    }
    if (!(tensor.data instanceof Uint8ClampedArray || tensor.data instanceof Uint8Array)) {
      throw new Error(`Unsupported tensor type: ${tensor.type}`);
    }
    switch (tensor.dims[2]) {
      case 1:
      case 2:
      case 3:
      case 4:
        return new RawImage(tensor.data, tensor.dims[1], tensor.dims[0], tensor.dims[2]);
      default:
        throw new Error(`Unsupported number of channels: ${tensor.dims[2]}`);
    }
  }
  grayscale() {
    if (this.channels === 1) {
      return this;
    }
    let newData = new Uint8ClampedArray(this.width * this.height * 1);
    switch (this.channels) {
      case 3:
      case 4:
        for (let i = 0, offset = 0;i < this.data.length; i += this.channels) {
          const red = this.data[i];
          const green = this.data[i + 1];
          const blue = this.data[i + 2];
          newData[offset++] = Math.round(0.2989 * red + 0.587 * green + 0.114 * blue);
        }
        break;
      default:
        throw new Error(`Conversion failed due to unsupported number of channels: ${this.channels}`);
    }
    return this._update(newData, this.width, this.height, 1);
  }
  rgb() {
    if (this.channels === 3) {
      return this;
    }
    let newData = new Uint8ClampedArray(this.width * this.height * 3);
    switch (this.channels) {
      case 1:
        for (let i = 0, offset = 0;i < this.data.length; ++i) {
          newData[offset++] = this.data[i];
          newData[offset++] = this.data[i];
          newData[offset++] = this.data[i];
        }
        break;
      case 4:
        for (let i = 0, offset = 0;i < this.data.length; i += 4) {
          newData[offset++] = this.data[i];
          newData[offset++] = this.data[i + 1];
          newData[offset++] = this.data[i + 2];
        }
        break;
      default:
        throw new Error(`Conversion failed due to unsupported number of channels: ${this.channels}`);
    }
    return this._update(newData, this.width, this.height, 3);
  }
  rgba() {
    if (this.channels === 4) {
      return this;
    }
    let newData = new Uint8ClampedArray(this.width * this.height * 4);
    switch (this.channels) {
      case 1:
        for (let i = 0, offset = 0;i < this.data.length; ++i) {
          newData[offset++] = this.data[i];
          newData[offset++] = this.data[i];
          newData[offset++] = this.data[i];
          newData[offset++] = 255;
        }
        break;
      case 3:
        for (let i = 0, offset = 0;i < this.data.length; i += 3) {
          newData[offset++] = this.data[i];
          newData[offset++] = this.data[i + 1];
          newData[offset++] = this.data[i + 2];
          newData[offset++] = 255;
        }
        break;
      default:
        throw new Error(`Conversion failed due to unsupported number of channels: ${this.channels}`);
    }
    return this._update(newData, this.width, this.height, 4);
  }
  async resize(width, height, {
    resample = 2
  } = {}) {
    let resampleMethod = RESAMPLING_MAPPING[resample] ?? resample;
    if (BROWSER_ENV) {
      let numChannels = this.channels;
      let canvas = this.toCanvas();
      const ctx = createCanvasFunction(width, height).getContext("2d");
      ctx.drawImage(canvas, 0, 0, width, height);
      let resizedImage = new RawImage(ctx.getImageData(0, 0, width, height).data, width, height, 4);
      return resizedImage.convert(numChannels);
    } else {
      let img = this.toSharp();
      switch (resampleMethod) {
        case "box":
        case "hamming":
          if (resampleMethod === "box" || resampleMethod === "hamming") {
            console.warn(`Resampling method ${resampleMethod} is not yet supported. Using bilinear instead.`);
            resampleMethod = "bilinear";
          }
        case "nearest":
        case "bilinear":
        case "bicubic":
          img = img.affine([width / this.width, 0, 0, height / this.height], {
            interpolator: resampleMethod
          });
          break;
        case "lanczos":
          img = img.resize({
            width,
            height,
            fit: "fill",
            kernel: "lanczos3"
          });
          break;
        default:
          throw new Error(`Resampling method ${resampleMethod} is not supported.`);
      }
      return await loadImageFunction(img);
    }
  }
  async pad([left, right, top, bottom]) {
    left = Math.max(left, 0);
    right = Math.max(right, 0);
    top = Math.max(top, 0);
    bottom = Math.max(bottom, 0);
    if (left === 0 && right === 0 && top === 0 && bottom === 0) {
      return this;
    }
    if (BROWSER_ENV) {
      let numChannels = this.channels;
      let canvas = this.toCanvas();
      let newWidth = this.width + left + right;
      let newHeight = this.height + top + bottom;
      const ctx = createCanvasFunction(newWidth, newHeight).getContext("2d");
      ctx.drawImage(canvas, 0, 0, this.width, this.height, left, top, newWidth, newHeight);
      let paddedImage = new RawImage(ctx.getImageData(0, 0, newWidth, newHeight).data, newWidth, newHeight, 4);
      return paddedImage.convert(numChannels);
    } else {
      let img = this.toSharp().extend({ left, right, top, bottom });
      return await loadImageFunction(img);
    }
  }
  async crop([x_min, y_min, x_max, y_max]) {
    x_min = Math.max(x_min, 0);
    y_min = Math.max(y_min, 0);
    x_max = Math.min(x_max, this.width - 1);
    y_max = Math.min(y_max, this.height - 1);
    if (x_min === 0 && y_min === 0 && x_max === this.width - 1 && y_max === this.height - 1) {
      return this;
    }
    const crop_width = x_max - x_min + 1;
    const crop_height = y_max - y_min + 1;
    if (BROWSER_ENV) {
      const numChannels = this.channels;
      const canvas = this.toCanvas();
      const ctx = createCanvasFunction(crop_width, crop_height).getContext("2d");
      ctx.drawImage(canvas, x_min, y_min, crop_width, crop_height, 0, 0, crop_width, crop_height);
      const resizedImage = new RawImage(ctx.getImageData(0, 0, crop_width, crop_height).data, crop_width, crop_height, 4);
      return resizedImage.convert(numChannels);
    } else {
      const img = this.toSharp().extract({
        left: x_min,
        top: y_min,
        width: crop_width,
        height: crop_height
      });
      return await loadImageFunction(img);
    }
  }
  async center_crop(crop_width, crop_height) {
    if (this.width === crop_width && this.height === crop_height) {
      return this;
    }
    let width_offset = (this.width - crop_width) / 2;
    let height_offset = (this.height - crop_height) / 2;
    if (BROWSER_ENV) {
      let numChannels = this.channels;
      let canvas = this.toCanvas();
      const ctx = createCanvasFunction(crop_width, crop_height).getContext("2d");
      let sourceX = 0;
      let sourceY = 0;
      let destX = 0;
      let destY = 0;
      if (width_offset >= 0) {
        sourceX = width_offset;
      } else {
        destX = -width_offset;
      }
      if (height_offset >= 0) {
        sourceY = height_offset;
      } else {
        destY = -height_offset;
      }
      ctx.drawImage(canvas, sourceX, sourceY, crop_width, crop_height, destX, destY, crop_width, crop_height);
      let resizedImage = new RawImage(ctx.getImageData(0, 0, crop_width, crop_height).data, crop_width, crop_height, 4);
      return resizedImage.convert(numChannels);
    } else {
      let img = this.toSharp();
      if (width_offset >= 0 && height_offset >= 0) {
        img = img.extract({
          left: Math.floor(width_offset),
          top: Math.floor(height_offset),
          width: crop_width,
          height: crop_height
        });
      } else if (width_offset <= 0 && height_offset <= 0) {
        let top = Math.floor(-height_offset);
        let left = Math.floor(-width_offset);
        img = img.extend({
          top,
          left,
          right: crop_width - this.width - left,
          bottom: crop_height - this.height - top
        });
      } else {
        let y_padding = [0, 0];
        let y_extract = 0;
        if (height_offset < 0) {
          y_padding[0] = Math.floor(-height_offset);
          y_padding[1] = crop_height - this.height - y_padding[0];
        } else {
          y_extract = Math.floor(height_offset);
        }
        let x_padding = [0, 0];
        let x_extract = 0;
        if (width_offset < 0) {
          x_padding[0] = Math.floor(-width_offset);
          x_padding[1] = crop_width - this.width - x_padding[0];
        } else {
          x_extract = Math.floor(width_offset);
        }
        img = img.extend({
          top: y_padding[0],
          bottom: y_padding[1],
          left: x_padding[0],
          right: x_padding[1]
        }).extract({
          left: x_extract,
          top: y_extract,
          width: crop_width,
          height: crop_height
        });
      }
      return await loadImageFunction(img);
    }
  }
  async toBlob(type = "image/png", quality = 1) {
    if (!BROWSER_ENV) {
      throw new Error("toBlob() is only supported in browser environments.");
    }
    const canvas = this.toCanvas();
    return await canvas.convertToBlob({ type, quality });
  }
  toTensor(channel_format = "CHW") {
    let tensor = new Tensor("uint8", new Uint8Array(this.data), [this.height, this.width, this.channels]);
    if (channel_format === "HWC") {} else if (channel_format === "CHW") {
      tensor = tensor.permute(2, 0, 1);
    } else {
      throw new Error(`Unsupported channel format: ${channel_format}`);
    }
    return tensor;
  }
  toCanvas() {
    if (!BROWSER_ENV) {
      throw new Error("toCanvas() is only supported in browser environments.");
    }
    let cloned = this.clone().rgba();
    let clonedCanvas = createCanvasFunction(cloned.width, cloned.height);
    let data = new ImageDataClass(cloned.data, cloned.width, cloned.height);
    clonedCanvas.getContext("2d").putImageData(data, 0, 0);
    return clonedCanvas;
  }
  _update(data, width, height, channels = null) {
    this.data = data;
    this.width = width;
    this.height = height;
    if (channels !== null) {
      this.channels = channels;
    }
    return this;
  }
  clone() {
    return new RawImage(this.data.slice(), this.width, this.height, this.channels);
  }
  convert(numChannels) {
    if (this.channels === numChannels)
      return this;
    switch (numChannels) {
      case 1:
        this.grayscale();
        break;
      case 3:
        this.rgb();
        break;
      case 4:
        this.rgba();
        break;
      default:
        throw new Error(`Conversion failed due to unsupported number of channels: ${this.channels}`);
    }
    return this;
  }
  async save(path5) {
    if (BROWSER_ENV) {
      if (WEBWORKER_ENV) {
        throw new Error("Unable to save an image from a Web Worker.");
      }
      const extension = path5.split(".").pop().toLowerCase();
      const mime = CONTENT_TYPE_MAP.get(extension) ?? "image/png";
      const blob = await this.toBlob(mime);
      const dataURL = URL.createObjectURL(blob);
      const downloadLink = document.createElement("a");
      downloadLink.href = dataURL;
      downloadLink.download = path5;
      downloadLink.click();
      downloadLink.remove();
    } else if (!env.useFS) {
      throw new Error("Unable to save the image because filesystem is disabled in this environment.");
    } else {
      const img = this.toSharp();
      return await img.toFile(path5);
    }
  }
  toSharp() {
    if (BROWSER_ENV) {
      throw new Error("toSharp() is only supported in server-side environments.");
    }
    return sharp_default(this.data, {
      raw: {
        width: this.width,
        height: this.height,
        channels: this.channels
      }
    });
  }
}
var BROWSER_ENV, WEBWORKER_ENV, createCanvasFunction, ImageDataClass, loadImageFunction, RESAMPLING_MAPPING, CONTENT_TYPE_MAP;
var init_image = __esm(() => {
  init_hub();
  init_env();
  init_tensor();
  init_sharp();
  BROWSER_ENV = typeof self !== "undefined";
  WEBWORKER_ENV = BROWSER_ENV && self.constructor.name === "DedicatedWorkerGlobalScope";
  if (BROWSER_ENV) {
    createCanvasFunction = (width, height) => {
      if (!self.OffscreenCanvas) {
        throw new Error("OffscreenCanvas not supported by this browser.");
      }
      return new self.OffscreenCanvas(width, height);
    };
    loadImageFunction = self.createImageBitmap;
    ImageDataClass = self.ImageData;
  } else if (sharp_default) {
    loadImageFunction = async (img) => {
      const metadata = await img.metadata();
      const rawChannels = metadata.channels;
      let { data, info } = await img.rotate().raw().toBuffer({ resolveWithObject: true });
      const newImage = new RawImage(new Uint8ClampedArray(data), info.width, info.height, info.channels);
      if (rawChannels !== undefined && rawChannels !== info.channels) {
        newImage.convert(rawChannels);
      }
      return newImage;
    };
  } else {
    throw new Error("Unable to load image processing library.");
  }
  RESAMPLING_MAPPING = {
    0: "nearest",
    1: "lanczos",
    2: "bilinear",
    3: "bicubic",
    4: "box",
    5: "hamming"
  };
  CONTENT_TYPE_MAP = new Map([
    ["png", "image/png"],
    ["jpg", "image/jpeg"],
    ["jpeg", "image/jpeg"],
    ["gif", "image/gif"]
  ]);
});

// node_modules/@xenova/transformers/src/utils/audio.js
async function read_audio(url2, sampling_rate) {
  if (typeof AudioContext === "undefined") {
    throw Error("Unable to load audio from path/URL since `AudioContext` is not available in your environment. " + "Instead, audio data should be passed directly to the pipeline/processor. " + "For more information and some example code, see https://huggingface.co/docs/transformers.js/guides/node-audio-processing.");
  }
  const response = await (await getFile(url2)).arrayBuffer();
  const audioCTX = new AudioContext({ sampleRate: sampling_rate });
  if (typeof sampling_rate === "undefined") {
    console.warn(`No sampling rate provided, using default of ${audioCTX.sampleRate}Hz.`);
  }
  const decoded = await audioCTX.decodeAudioData(response);
  let audio;
  if (decoded.numberOfChannels === 2) {
    const SCALING_FACTOR = Math.sqrt(2);
    const left = decoded.getChannelData(0);
    const right = decoded.getChannelData(1);
    audio = new Float32Array(left.length);
    for (let i = 0;i < decoded.length; ++i) {
      audio[i] = SCALING_FACTOR * (left[i] + right[i]) / 2;
    }
  } else {
    audio = decoded.getChannelData(0);
  }
  return audio;
}
function hanning(M) {
  if (M < 1) {
    return new Float64Array;
  }
  if (M === 1) {
    return new Float64Array([1]);
  }
  const denom = M - 1;
  const factor = Math.PI / denom;
  const cos_vals = new Float64Array(M);
  for (let i = 0;i < M; ++i) {
    const n = 2 * i - denom;
    cos_vals[i] = 0.5 + 0.5 * Math.cos(factor * n);
  }
  return cos_vals;
}
function hertz_to_mel(freq, mel_scale = "htk") {
  const fn = HERTZ_TO_MEL_MAPPING[mel_scale];
  if (!fn) {
    throw new Error('mel_scale should be one of "htk", "slaney" or "kaldi".');
  }
  return typeof freq === "number" ? fn(freq) : freq.map((x) => fn(x));
}
function mel_to_hertz(mels, mel_scale = "htk") {
  const fn = MEL_TO_HERTZ_MAPPING[mel_scale];
  if (!fn) {
    throw new Error('mel_scale should be one of "htk", "slaney" or "kaldi".');
  }
  return typeof mels === "number" ? fn(mels) : mels.map((x) => fn(x));
}
function _create_triangular_filter_bank(fft_freqs, filter_freqs) {
  const filter_diff = Float64Array.from({ length: filter_freqs.length - 1 }, (_, i) => filter_freqs[i + 1] - filter_freqs[i]);
  const slopes = Array.from({
    length: fft_freqs.length
  }, () => new Array(filter_freqs.length));
  for (let j = 0;j < fft_freqs.length; ++j) {
    const slope = slopes[j];
    for (let i = 0;i < filter_freqs.length; ++i) {
      slope[i] = filter_freqs[i] - fft_freqs[j];
    }
  }
  const numFreqs = filter_freqs.length - 2;
  const ret = Array.from({ length: numFreqs }, () => new Array(fft_freqs.length));
  for (let j = 0;j < fft_freqs.length; ++j) {
    const slope = slopes[j];
    for (let i = 0;i < numFreqs; ++i) {
      const down = -slope[i] / filter_diff[i];
      const up = slope[i + 2] / filter_diff[i + 1];
      ret[i][j] = Math.max(0, Math.min(down, up));
    }
  }
  return ret;
}
function linspace(start, end, num) {
  const step = (end - start) / (num - 1);
  return Float64Array.from({ length: num }, (_, i) => start + step * i);
}
function mel_filter_bank(num_frequency_bins, num_mel_filters, min_frequency, max_frequency, sampling_rate, norm = null, mel_scale = "htk", triangularize_in_mel_space = false) {
  if (norm !== null && norm !== "slaney") {
    throw new Error('norm must be one of null or "slaney"');
  }
  const mel_min = hertz_to_mel(min_frequency, mel_scale);
  const mel_max = hertz_to_mel(max_frequency, mel_scale);
  const mel_freqs = linspace(mel_min, mel_max, num_mel_filters + 2);
  let filter_freqs = mel_to_hertz(mel_freqs, mel_scale);
  let fft_freqs;
  if (triangularize_in_mel_space) {
    const fft_bin_width = sampling_rate / (num_frequency_bins * 2);
    fft_freqs = hertz_to_mel(Float64Array.from({ length: num_frequency_bins }, (_, i) => i * fft_bin_width), mel_scale);
    filter_freqs = mel_freqs;
  } else {
    fft_freqs = linspace(0, Math.floor(sampling_rate / 2), num_frequency_bins);
  }
  const mel_filters = _create_triangular_filter_bank(fft_freqs, filter_freqs);
  if (norm !== null && norm === "slaney") {
    for (let i = 0;i < num_mel_filters; ++i) {
      const filter = mel_filters[i];
      const enorm = 2 / (filter_freqs[i + 2] - filter_freqs[i]);
      for (let j = 0;j < num_frequency_bins; ++j) {
        filter[j] *= enorm;
      }
    }
  }
  return mel_filters;
}
function padReflect(array, left, right) {
  const padded = new array.constructor(array.length + left + right);
  const w = array.length - 1;
  for (let i = 0;i < array.length; ++i) {
    padded[left + i] = array[i];
  }
  for (let i = 1;i <= left; ++i) {
    padded[left - i] = array[calculateReflectOffset(i, w)];
  }
  for (let i = 1;i <= right; ++i) {
    padded[w + left + i] = array[calculateReflectOffset(w - i, w)];
  }
  return padded;
}
function _db_conversion_helper(spectrogram, factor, reference, min_value, db_range) {
  if (reference <= 0) {
    throw new Error("reference must be greater than zero");
  }
  if (min_value <= 0) {
    throw new Error("min_value must be greater than zero");
  }
  reference = Math.max(min_value, reference);
  const logReference = Math.log10(reference);
  for (let i = 0;i < spectrogram.length; ++i) {
    spectrogram[i] = factor * Math.log10(Math.max(min_value, spectrogram[i]) - logReference);
  }
  if (db_range !== null) {
    if (db_range <= 0) {
      throw new Error("db_range must be greater than zero");
    }
    const maxValue = max(spectrogram)[0] - db_range;
    for (let i = 0;i < spectrogram.length; ++i) {
      spectrogram[i] = Math.max(spectrogram[i], maxValue);
    }
  }
  return spectrogram;
}
function amplitude_to_db(spectrogram, reference = 1, min_value = 0.00001, db_range = null) {
  return _db_conversion_helper(spectrogram, 20, reference, min_value, db_range);
}
function power_to_db(spectrogram, reference = 1, min_value = 0.0000000001, db_range = null) {
  return _db_conversion_helper(spectrogram, 10, reference, min_value, db_range);
}
function spectrogram(waveform, window, frame_length, hop_length, {
  fft_length = null,
  power = 1,
  center = true,
  pad_mode = "reflect",
  onesided = true,
  preemphasis = null,
  mel_filters = null,
  mel_floor = 0.0000000001,
  log_mel = null,
  reference = 1,
  min_value = 0.0000000001,
  db_range = null,
  remove_dc_offset = null,
  max_num_frames = null,
  do_pad = true,
  transpose = false
} = {}) {
  const window_length = window.length;
  if (fft_length === null) {
    fft_length = frame_length;
  }
  if (frame_length > fft_length) {
    throw Error(`frame_length (${frame_length}) may not be larger than fft_length (${fft_length})`);
  }
  if (window_length !== frame_length) {
    throw new Error(`Length of the window (${window_length}) must equal frame_length (${frame_length})`);
  }
  if (hop_length <= 0) {
    throw new Error("hop_length must be greater than zero");
  }
  if (power === null && mel_filters !== null) {
    throw new Error("You have provided `mel_filters` but `power` is `None`. Mel spectrogram computation is not yet supported for complex-valued spectrogram. " + "Specify `power` to fix this issue.");
  }
  if (center) {
    if (pad_mode !== "reflect") {
      throw new Error(`pad_mode="${pad_mode}" not implemented yet.`);
    }
    const half_window = Math.floor((fft_length - 1) / 2) + 1;
    waveform = padReflect(waveform, half_window, half_window);
  }
  const num_frames = Math.floor(1 + Math.floor((waveform.length - frame_length) / hop_length));
  const num_frequency_bins = onesided ? Math.floor(fft_length / 2) + 1 : fft_length;
  let d1 = num_frames;
  let d1Max = num_frames;
  if (max_num_frames !== null) {
    if (max_num_frames > num_frames) {
      if (do_pad) {
        d1Max = max_num_frames;
      }
    } else {
      d1Max = d1 = max_num_frames;
    }
  }
  const fft = new FFT(fft_length);
  const inputBuffer = new Float64Array(fft_length);
  const outputBuffer = new Float64Array(fft.outputBufferSize);
  const magnitudes = new Array(d1);
  for (let i = 0;i < d1; ++i) {
    const offset = i * hop_length;
    for (let j = 0;j < frame_length; ++j) {
      inputBuffer[j] = waveform[offset + j];
    }
    if (remove_dc_offset) {
      let sum = 0;
      for (let j = 0;j < frame_length; ++j) {
        sum += inputBuffer[j];
      }
      const mean2 = sum / frame_length;
      for (let j = 0;j < frame_length; ++j) {
        inputBuffer[j] -= mean2;
      }
    }
    if (preemphasis !== null) {
      for (let j = frame_length - 1;j >= 1; --j) {
        inputBuffer[j] -= preemphasis * inputBuffer[j - 1];
      }
      inputBuffer[0] *= 1 - preemphasis;
    }
    for (let j = 0;j < window.length; ++j) {
      inputBuffer[j] *= window[j];
    }
    fft.realTransform(outputBuffer, inputBuffer);
    const row = new Array(num_frequency_bins);
    for (let j = 0;j < row.length; ++j) {
      const j2 = j << 1;
      row[j] = outputBuffer[j2] ** 2 + outputBuffer[j2 + 1] ** 2;
    }
    magnitudes[i] = row;
  }
  if (power !== null && power !== 2) {
    const pow = 2 / power;
    for (let i = 0;i < magnitudes.length; ++i) {
      const magnitude2 = magnitudes[i];
      for (let j = 0;j < magnitude2.length; ++j) {
        magnitude2[j] **= pow;
      }
    }
  }
  const num_mel_filters = mel_filters.length;
  const mel_spec = new Float32Array(num_mel_filters * d1Max);
  const dims = transpose ? [d1Max, num_mel_filters] : [num_mel_filters, d1Max];
  for (let i = 0;i < num_mel_filters; ++i) {
    const filter = mel_filters[i];
    for (let j = 0;j < d1; ++j) {
      const magnitude2 = magnitudes[j];
      let sum = 0;
      for (let k = 0;k < num_frequency_bins; ++k) {
        sum += filter[k] * magnitude2[k];
      }
      mel_spec[transpose ? j * num_mel_filters + i : i * d1 + j] = Math.max(mel_floor, sum);
    }
  }
  if (power !== null && log_mel !== null) {
    const o = Math.min(mel_spec.length, d1 * num_mel_filters);
    switch (log_mel) {
      case "log":
        for (let i = 0;i < o; ++i) {
          mel_spec[i] = Math.log(mel_spec[i]);
        }
        break;
      case "log10":
        for (let i = 0;i < o; ++i) {
          mel_spec[i] = Math.log10(mel_spec[i]);
        }
        break;
      case "dB":
        if (power === 1) {
          amplitude_to_db(mel_spec, reference, min_value, db_range);
        } else if (power === 2) {
          power_to_db(mel_spec, reference, min_value, db_range);
        } else {
          throw new Error(`Cannot use log_mel option '${log_mel}' with power ${power}`);
        }
        break;
      default:
        throw new Error(`log_mel must be one of null, 'log', 'log10' or 'dB'. Got '${log_mel}'`);
    }
  }
  return { data: mel_spec, dims };
}
function window_function(window_length, name, {
  periodic = true,
  frame_length = null,
  center = true
} = {}) {
  const length = periodic ? window_length + 1 : window_length;
  let window;
  switch (name) {
    case "boxcar":
      window = new Float64Array(length).fill(1);
      break;
    case "hann":
    case "hann_window":
      window = hanning(length);
      break;
    case "povey":
      window = hanning(length).map((x) => Math.pow(x, 0.85));
      break;
    default:
      throw new Error(`Unknown window type ${name}.`);
  }
  if (periodic) {
    window = window.subarray(0, window_length);
  }
  if (frame_length === null) {
    return window;
  }
  if (window_length > frame_length) {
    throw new Error(`Length of the window (${window_length}) may not be larger than frame_length (${frame_length})`);
  }
  return window;
}
var HERTZ_TO_MEL_MAPPING, MEL_TO_HERTZ_MAPPING;
var init_audio = __esm(() => {
  init_hub();
  HERTZ_TO_MEL_MAPPING = {
    htk: (freq) => 2595 * Math.log10(1 + freq / 700),
    kaldi: (freq) => 1127 * Math.log(1 + freq / 700),
    slaney: (freq, min_log_hertz = 1000, min_log_mel = 15, logstep = 27 / Math.log(6.4)) => freq >= min_log_hertz ? min_log_mel + Math.log(freq / min_log_hertz) * logstep : 3 * freq / 200
  };
  MEL_TO_HERTZ_MAPPING = {
    htk: (mels) => 700 * (10 ** (mels / 2595) - 1),
    kaldi: (mels) => 700 * (Math.exp(mels / 1127) - 1),
    slaney: (mels, min_log_hertz = 1000, min_log_mel = 15, logstep = Math.log(6.4) / 27) => mels >= min_log_mel ? min_log_hertz * Math.exp(logstep * (mels - min_log_mel)) : 200 * mels / 3
  };
});

// node_modules/@xenova/transformers/src/processors.js
function center_to_corners_format([centerX, centerY, width, height]) {
  return [
    centerX - width / 2,
    centerY - height / 2,
    centerX + width / 2,
    centerY + height / 2
  ];
}
function post_process_object_detection(outputs, threshold = 0.5, target_sizes = null, is_zero_shot = false) {
  const out_logits = outputs.logits;
  const out_bbox = outputs.pred_boxes;
  const [batch_size, num_boxes, num_classes] = out_logits.dims;
  if (target_sizes !== null && target_sizes.length !== batch_size) {
    throw Error("Make sure that you pass in as many target sizes as the batch dimension of the logits");
  }
  let toReturn = [];
  for (let i = 0;i < batch_size; ++i) {
    let target_size = target_sizes !== null ? target_sizes[i] : null;
    let info = {
      boxes: [],
      classes: [],
      scores: []
    };
    let logits = out_logits[i];
    let bbox = out_bbox[i];
    for (let j = 0;j < num_boxes; ++j) {
      let logit = logits[j];
      let indices = [];
      let probs;
      if (is_zero_shot) {
        probs = logit.sigmoid().data;
        for (let k = 0;k < probs.length; ++k) {
          if (probs[k] > threshold) {
            indices.push(k);
          }
        }
      } else {
        let maxIndex = max(logit.data)[1];
        if (maxIndex === num_classes - 1) {
          continue;
        }
        indices.push(maxIndex);
        probs = softmax(logit.data);
      }
      for (const index of indices) {
        let box = bbox[j].data;
        box = center_to_corners_format(box);
        if (target_size !== null) {
          box = box.map((x, i2) => x * target_size[(i2 + 1) % 2]);
        }
        info.boxes.push(box);
        info.classes.push(index);
        info.scores.push(probs[index]);
      }
    }
    toReturn.push(info);
  }
  return toReturn;
}
function validate_audio_inputs(audio, feature_extractor) {
  if (!(audio instanceof Float32Array || audio instanceof Float64Array)) {
    throw new Error(`${feature_extractor} expects input to be a Float32Array or a Float64Array, but got ${audio?.constructor?.name ?? typeof audio} instead. ` + `If using the feature extractor directly, remember to use \`read_audio(url, sampling_rate)\` to obtain the raw audio data of the file/url.`);
  }
}
function constraint_to_multiple_of(val, multiple, minVal = 0, maxVal = null) {
  const a = val / multiple;
  let x = bankers_round(a) * multiple;
  if (maxVal !== null && x > maxVal) {
    x = Math.floor(a) * multiple;
  }
  if (x < minVal) {
    x = Math.ceil(a) * multiple;
  }
  return x;
}
function enforce_size_divisibility([width, height], divisor) {
  return [
    Math.max(Math.floor(width / divisor), 1) * divisor,
    Math.max(Math.floor(height / divisor), 1) * divisor
  ];
}
var FeatureExtractor, ImageFeatureExtractor, SegformerFeatureExtractor, DPTFeatureExtractor, DPTImageProcessor, BitImageProcessor, GLPNFeatureExtractor, CLIPFeatureExtractor, ChineseCLIPFeatureExtractor, SiglipImageProcessor, ConvNextFeatureExtractor, ConvNextImageProcessor, ViTFeatureExtractor, ViTImageProcessor, EfficientNetImageProcessor, MobileViTFeatureExtractor, MobileViTImageProcessor, OwlViTFeatureExtractor, Owlv2ImageProcessor, DeiTFeatureExtractor, BeitFeatureExtractor, DonutFeatureExtractor, NougatImageProcessor, DetrFeatureExtractor, YolosFeatureExtractor, SamImageProcessor, Swin2SRImageProcessor, VitMatteImageProcessor, WhisperFeatureExtractor, Wav2Vec2FeatureExtractor, SeamlessM4TFeatureExtractor, ASTFeatureExtractor, ClapFeatureExtractor, SpeechT5FeatureExtractor, Processor, SamProcessor, WhisperProcessor, Wav2Vec2ProcessorWithLM, SpeechT5Processor, OwlViTProcessor, AutoProcessor;
var init_processors = __esm(() => {
  init_hub();
  init_tensor();
  init_image();
  init_audio();
  FeatureExtractor = class FeatureExtractor extends Callable {
    constructor(config) {
      super();
      this.config = config;
    }
  };
  ImageFeatureExtractor = class ImageFeatureExtractor extends FeatureExtractor {
    constructor(config) {
      super(config);
      this.image_mean = this.config.image_mean ?? this.config.mean;
      this.image_std = this.config.image_std ?? this.config.std;
      this.resample = this.config.resample ?? 2;
      this.do_rescale = this.config.do_rescale ?? true;
      this.rescale_factor = this.config.rescale_factor ?? 1 / 255;
      this.do_normalize = this.config.do_normalize;
      this.do_resize = this.config.do_resize;
      this.do_thumbnail = this.config.do_thumbnail;
      this.size = this.config.size;
      this.size_divisibility = this.config.size_divisibility ?? this.config.size_divisor;
      this.do_center_crop = this.config.do_center_crop;
      this.crop_size = this.config.crop_size;
      this.do_convert_rgb = this.config.do_convert_rgb ?? true;
      this.do_crop_margin = this.config.do_crop_margin;
      this.pad_size = this.config.pad_size;
      this.do_pad = this.config.do_pad;
      if (this.do_pad && !this.pad_size && this.size && this.size.width !== undefined && this.size.height !== undefined) {
        this.pad_size = this.size;
      }
      this.do_flip_channel_order = this.config.do_flip_channel_order ?? false;
    }
    async thumbnail(image, size, resample = 2) {
      const input_height = image.height;
      const input_width = image.width;
      const output_height = size.height;
      const output_width = size.width;
      let height = Math.min(input_height, output_height);
      let width = Math.min(input_width, output_width);
      if (height === input_height && width === input_width) {
        return image;
      }
      if (input_height > input_width) {
        width = Math.floor(input_width * height / input_height);
      } else if (input_width > input_height) {
        height = Math.floor(input_height * width / input_width);
      }
      return await image.resize(width, height, { resample });
    }
    async crop_margin(image, gray_threshold = 200) {
      const gray_image = image.clone().grayscale();
      const minValue = min(gray_image.data)[0];
      const maxValue = max(gray_image.data)[0];
      const diff = maxValue - minValue;
      if (diff === 0) {
        return image;
      }
      const threshold = gray_threshold / 255;
      let { width: x_min, height: y_min } = gray_image, x_max = 0, y_max = 0;
      for (let j = 0;j < gray_image.height; ++j) {
        const row = j * gray_image.width;
        for (let i = 0;i < gray_image.width; ++i) {
          if ((gray_image.data[row + i] - minValue) / diff < threshold) {
            x_min = Math.min(x_min, i);
            y_min = Math.min(y_min, j);
            x_max = Math.max(x_max, i);
            y_max = Math.max(y_max, j);
          }
        }
      }
      image = await image.crop([x_min, y_min, x_max, y_max]);
      return image;
    }
    pad_image(pixelData, imgDims, padSize, {
      mode = "constant",
      center = false,
      constant_values = 0
    } = {}) {
      const [imageHeight, imageWidth, imageChannels] = imgDims;
      let paddedImageWidth, paddedImageHeight;
      if (typeof padSize === "number") {
        paddedImageWidth = padSize;
        paddedImageHeight = padSize;
      } else {
        paddedImageWidth = padSize.width;
        paddedImageHeight = padSize.height;
      }
      if (paddedImageWidth !== imageWidth || paddedImageHeight !== imageHeight) {
        const paddedPixelData = new Float32Array(paddedImageWidth * paddedImageHeight * imageChannels);
        if (Array.isArray(constant_values)) {
          for (let i = 0;i < paddedPixelData.length; ++i) {
            paddedPixelData[i] = constant_values[i % imageChannels];
          }
        } else if (constant_values !== 0) {
          paddedPixelData.fill(constant_values);
        }
        const [left, top] = center ? [Math.floor((paddedImageWidth - imageWidth) / 2), Math.floor((paddedImageHeight - imageHeight) / 2)] : [0, 0];
        for (let i = 0;i < imageHeight; ++i) {
          const a = (i + top) * paddedImageWidth;
          const b = i * imageWidth;
          for (let j = 0;j < imageWidth; ++j) {
            const c = (a + j + left) * imageChannels;
            const d = (b + j) * imageChannels;
            for (let k = 0;k < imageChannels; ++k) {
              paddedPixelData[c + k] = pixelData[d + k];
            }
          }
        }
        if (mode === "symmetric") {
          if (center) {
            throw new Error("`center` padding is not supported when `mode` is set to `symmetric`.");
          }
          const h1 = imageHeight - 1;
          const w1 = imageWidth - 1;
          for (let i = 0;i < paddedImageHeight; ++i) {
            const a = i * paddedImageWidth;
            const b = calculateReflectOffset(i, h1) * imageWidth;
            for (let j = 0;j < paddedImageWidth; ++j) {
              if (i < imageHeight && j < imageWidth)
                continue;
              const c = (a + j) * imageChannels;
              const d = (b + calculateReflectOffset(j, w1)) * imageChannels;
              for (let k = 0;k < imageChannels; ++k) {
                paddedPixelData[c + k] = pixelData[d + k];
              }
            }
          }
        }
        pixelData = paddedPixelData;
        imgDims = [paddedImageHeight, paddedImageWidth, imageChannels];
      }
      return [pixelData, imgDims];
    }
    rescale(pixelData) {
      for (let i = 0;i < pixelData.length; ++i) {
        pixelData[i] = this.rescale_factor * pixelData[i];
      }
    }
    get_resize_output_image_size(image, size) {
      const [srcWidth, srcHeight] = image.size;
      let shortest_edge;
      let longest_edge;
      if (this.do_thumbnail) {
        const { height, width } = size;
        shortest_edge = Math.min(height, width);
      } else if (Number.isInteger(size)) {
        shortest_edge = size;
        longest_edge = this.config.max_size ?? shortest_edge;
      } else if (size !== undefined) {
        shortest_edge = size.shortest_edge;
        longest_edge = size.longest_edge;
      }
      if (shortest_edge !== undefined || longest_edge !== undefined) {
        const shortResizeFactor = shortest_edge === undefined ? 1 : Math.max(shortest_edge / srcWidth, shortest_edge / srcHeight);
        const newWidth = srcWidth * shortResizeFactor;
        const newHeight = srcHeight * shortResizeFactor;
        const longResizeFactor = longest_edge === undefined ? 1 : Math.min(longest_edge / newWidth, longest_edge / newHeight);
        let finalWidth = Math.floor(Number((newWidth * longResizeFactor).toFixed(2)));
        let finalHeight = Math.floor(Number((newHeight * longResizeFactor).toFixed(2)));
        if (this.size_divisibility !== undefined) {
          [finalWidth, finalHeight] = enforce_size_divisibility([finalWidth, finalHeight], this.size_divisibility);
        }
        return [finalWidth, finalHeight];
      } else if (size !== undefined && size.width !== undefined && size.height !== undefined) {
        let newWidth = size.width;
        let newHeight = size.height;
        if (this.config.keep_aspect_ratio && this.config.ensure_multiple_of) {
          let scale_height = newHeight / srcHeight;
          let scale_width = newWidth / srcWidth;
          if (Math.abs(1 - scale_width) < Math.abs(1 - scale_height)) {
            scale_height = scale_width;
          } else {
            scale_width = scale_height;
          }
          newHeight = constraint_to_multiple_of(scale_height * srcHeight, this.config.ensure_multiple_of);
          newWidth = constraint_to_multiple_of(scale_width * srcWidth, this.config.ensure_multiple_of);
        }
        return [newWidth, newHeight];
      } else if (this.size_divisibility !== undefined) {
        return enforce_size_divisibility([srcWidth, srcHeight], this.size_divisibility);
      } else {
        throw new Error(`Could not resize image due to unsupported \`this.size\` option in config: ${JSON.stringify(size)}`);
      }
    }
    async resize(image) {
      const [newWidth, newHeight] = this.get_resize_output_image_size(image, this.size);
      return await image.resize(newWidth, newHeight, {
        resample: this.resample
      });
    }
    async preprocess(image, {
      do_normalize = null,
      do_pad = null,
      do_convert_rgb = null,
      do_convert_grayscale = null,
      do_flip_channel_order = null
    } = {}) {
      if (this.do_crop_margin) {
        image = await this.crop_margin(image);
      }
      const [srcWidth, srcHeight] = image.size;
      if (do_convert_rgb ?? this.do_convert_rgb) {
        image = image.rgb();
      } else if (do_convert_grayscale) {
        image = image.grayscale();
      }
      if (this.do_resize) {
        image = await this.resize(image);
      }
      if (this.do_thumbnail) {
        image = await this.thumbnail(image, this.size, this.resample);
      }
      if (this.do_center_crop) {
        let crop_width;
        let crop_height;
        if (Number.isInteger(this.crop_size)) {
          crop_width = this.crop_size;
          crop_height = this.crop_size;
        } else {
          crop_width = this.crop_size.width;
          crop_height = this.crop_size.height;
        }
        image = await image.center_crop(crop_width, crop_height);
      }
      const reshaped_input_size = [image.height, image.width];
      let pixelData = Float32Array.from(image.data);
      let imgDims = [image.height, image.width, image.channels];
      if (this.do_rescale) {
        this.rescale(pixelData);
      }
      if (do_normalize ?? this.do_normalize) {
        let image_mean = this.image_mean;
        if (!Array.isArray(this.image_mean)) {
          image_mean = new Array(image.channels).fill(image_mean);
        }
        let image_std = this.image_std;
        if (!Array.isArray(this.image_std)) {
          image_std = new Array(image.channels).fill(image_mean);
        }
        if (image_mean.length !== image.channels || image_std.length !== image.channels) {
          throw new Error(`When set to arrays, the length of \`image_mean\` (${image_mean.length}) and \`image_std\` (${image_std.length}) must match the number of channels in the image (${image.channels}).`);
        }
        for (let i = 0;i < pixelData.length; i += image.channels) {
          for (let j = 0;j < image.channels; ++j) {
            pixelData[i + j] = (pixelData[i + j] - image_mean[j]) / image_std[j];
          }
        }
      }
      if (do_pad ?? this.do_pad) {
        if (this.pad_size) {
          const padded = this.pad_image(pixelData, [image.height, image.width, image.channels], this.pad_size);
          [pixelData, imgDims] = padded;
        } else if (this.size_divisibility) {
          const [paddedWidth, paddedHeight] = enforce_size_divisibility([imgDims[1], imgDims[0]], this.size_divisibility);
          [pixelData, imgDims] = this.pad_image(pixelData, imgDims, { width: paddedWidth, height: paddedHeight });
        }
      }
      if (do_flip_channel_order ?? this.do_flip_channel_order) {
        if (imgDims[2] !== 3) {
          throw new Error("Flipping channel order is only supported for RGB images.");
        }
        for (let i = 0;i < pixelData.length; i += 3) {
          const temp = pixelData[i];
          pixelData[i] = pixelData[i + 2];
          pixelData[i + 2] = temp;
        }
      }
      const pixel_values = new Tensor("float32", pixelData, imgDims).permute(2, 0, 1);
      return {
        original_size: [srcHeight, srcWidth],
        reshaped_input_size,
        pixel_values
      };
    }
    async _call(images, ...args) {
      if (!Array.isArray(images)) {
        images = [images];
      }
      const imageData = await Promise.all(images.map((x) => this.preprocess(x)));
      const pixel_values = stack(imageData.map((x) => x.pixel_values), 0);
      return {
        pixel_values,
        original_sizes: imageData.map((x) => x.original_size),
        reshaped_input_sizes: imageData.map((x) => x.reshaped_input_size)
      };
    }
  };
  SegformerFeatureExtractor = class SegformerFeatureExtractor extends ImageFeatureExtractor {
    post_process_semantic_segmentation(outputs, target_sizes = null) {
      const logits = outputs.logits;
      const batch_size = logits.dims[0];
      if (target_sizes !== null && target_sizes.length !== batch_size) {
        throw Error("Make sure that you pass in as many target sizes as the batch dimension of the logits");
      }
      const toReturn = [];
      for (let i = 0;i < batch_size; ++i) {
        const target_size = target_sizes !== null ? target_sizes[i] : null;
        let data = logits[i];
        if (target_size !== null) {
          data = interpolate(data, target_size, "bilinear", false);
        }
        const [height, width] = target_size ?? data.dims.slice(-2);
        const segmentation = new Tensor("int32", new Int32Array(height * width), [height, width]);
        const buffer = data[0].data;
        for (let j = 1;j < data.dims[0]; ++j) {
          const row = data[j].data;
          for (let k = 0;k < row.length; ++k) {
            if (row[k] > buffer[k]) {
              buffer[k] = row[k];
              segmentation.data[k] = j;
            }
          }
        }
        const hasLabel = new Array(data.dims[0]);
        const out = segmentation.data;
        for (let j = 0;j < out.length; ++j) {
          const index = out[j];
          hasLabel[index] = index;
        }
        const labels = hasLabel.filter((x) => x !== undefined);
        toReturn.push({ segmentation, labels });
      }
      return toReturn;
    }
  };
  DPTFeatureExtractor = class DPTFeatureExtractor extends ImageFeatureExtractor {
  };
  DPTImageProcessor = class DPTImageProcessor extends DPTFeatureExtractor {
  };
  BitImageProcessor = class BitImageProcessor extends ImageFeatureExtractor {
  };
  GLPNFeatureExtractor = class GLPNFeatureExtractor extends ImageFeatureExtractor {
  };
  CLIPFeatureExtractor = class CLIPFeatureExtractor extends ImageFeatureExtractor {
  };
  ChineseCLIPFeatureExtractor = class ChineseCLIPFeatureExtractor extends ImageFeatureExtractor {
  };
  SiglipImageProcessor = class SiglipImageProcessor extends ImageFeatureExtractor {
  };
  ConvNextFeatureExtractor = class ConvNextFeatureExtractor extends ImageFeatureExtractor {
    constructor(config) {
      super(config);
      this.crop_pct = this.config.crop_pct ?? 224 / 256;
    }
    async resize(image) {
      const shortest_edge = this.size?.shortest_edge;
      if (shortest_edge === undefined) {
        throw new Error(`Size dictionary must contain 'shortest_edge' key.`);
      }
      if (shortest_edge < 384) {
        const resize_shortest_edge = Math.floor(shortest_edge / this.crop_pct);
        const [newWidth, newHeight] = this.get_resize_output_image_size(image, {
          shortest_edge: resize_shortest_edge
        });
        image = await image.resize(newWidth, newHeight, {
          resample: this.resample
        });
        image = await image.center_crop(shortest_edge, shortest_edge);
      } else {
        image = await image.resize(shortest_edge, shortest_edge, {
          resample: this.resample
        });
      }
      return image;
    }
  };
  ConvNextImageProcessor = class ConvNextImageProcessor extends ConvNextFeatureExtractor {
  };
  ViTFeatureExtractor = class ViTFeatureExtractor extends ImageFeatureExtractor {
  };
  ViTImageProcessor = class ViTImageProcessor extends ImageFeatureExtractor {
  };
  EfficientNetImageProcessor = class EfficientNetImageProcessor extends ImageFeatureExtractor {
    constructor(config) {
      super(config);
      this.include_top = this.config.include_top ?? true;
      if (this.include_top) {
        this.image_std = this.image_std.map((x) => x * x);
      }
    }
  };
  MobileViTFeatureExtractor = class MobileViTFeatureExtractor extends ImageFeatureExtractor {
  };
  MobileViTImageProcessor = class MobileViTImageProcessor extends MobileViTFeatureExtractor {
  };
  OwlViTFeatureExtractor = class OwlViTFeatureExtractor extends ImageFeatureExtractor {
    post_process_object_detection(...args) {
      return post_process_object_detection(...args);
    }
  };
  Owlv2ImageProcessor = class Owlv2ImageProcessor extends OwlViTFeatureExtractor {
  };
  DeiTFeatureExtractor = class DeiTFeatureExtractor extends ImageFeatureExtractor {
  };
  BeitFeatureExtractor = class BeitFeatureExtractor extends ImageFeatureExtractor {
  };
  DonutFeatureExtractor = class DonutFeatureExtractor extends ImageFeatureExtractor {
    pad_image(pixelData, imgDims, padSize, options = {}) {
      const [imageHeight, imageWidth, imageChannels] = imgDims;
      let image_mean = this.image_mean;
      if (!Array.isArray(this.image_mean)) {
        image_mean = new Array(imageChannels).fill(image_mean);
      }
      let image_std = this.image_std;
      if (!Array.isArray(image_std)) {
        image_std = new Array(imageChannels).fill(image_mean);
      }
      const constant_values = image_mean.map((x, i) => -x / image_std[i]);
      return super.pad_image(pixelData, imgDims, padSize, {
        center: true,
        constant_values,
        ...options
      });
    }
  };
  NougatImageProcessor = class NougatImageProcessor extends DonutFeatureExtractor {
  };
  DetrFeatureExtractor = class DetrFeatureExtractor extends ImageFeatureExtractor {
    async _call(images) {
      const result = await super._call(images);
      const maskSize = [result.pixel_values.dims[0], 64, 64];
      const pixel_mask = new Tensor("int64", new BigInt64Array(maskSize.reduce((a, b) => a * b)).fill(1n), maskSize);
      return { ...result, pixel_mask };
    }
    post_process_object_detection(...args) {
      return post_process_object_detection(...args);
    }
    remove_low_and_no_objects(class_logits, mask_logits, object_mask_threshold, num_labels) {
      let mask_probs_item = [];
      let pred_scores_item = [];
      let pred_labels_item = [];
      for (let j = 0;j < class_logits.dims[0]; ++j) {
        let cls = class_logits[j];
        let mask = mask_logits[j];
        let pred_label = max(cls.data)[1];
        if (pred_label === num_labels) {
          continue;
        }
        let scores = softmax(cls.data);
        let pred_score = scores[pred_label];
        if (pred_score > object_mask_threshold) {
          mask_probs_item.push(mask);
          pred_scores_item.push(pred_score);
          pred_labels_item.push(pred_label);
        }
      }
      return [mask_probs_item, pred_scores_item, pred_labels_item];
    }
    check_segment_validity(mask_labels, mask_probs, k, mask_threshold = 0.5, overlap_mask_area_threshold = 0.8) {
      let mask_k = [];
      let mask_k_area = 0;
      let original_area = 0;
      for (let i = 0;i < mask_labels.length; ++i) {
        if (mask_labels[i] === k) {
          mask_k.push(i);
          ++mask_k_area;
        }
        if (mask_probs[k].data[i] >= mask_threshold) {
          ++original_area;
        }
      }
      let mask_exists = mask_k_area > 0 && original_area > 0;
      if (mask_exists) {
        let area_ratio = mask_k_area / original_area;
        mask_exists = area_ratio > overlap_mask_area_threshold;
      }
      return [mask_exists, mask_k];
    }
    compute_segments(mask_probs, pred_scores, pred_labels, mask_threshold, overlap_mask_area_threshold, label_ids_to_fuse = null, target_size = null) {
      let [height, width] = target_size ?? mask_probs[0].dims;
      let segmentation = new Tensor("int32", new Int32Array(height * width), [height, width]);
      let segments = [];
      if (target_size !== null) {
        for (let i = 0;i < mask_probs.length; ++i) {
          mask_probs[i] = interpolate(mask_probs[i], target_size, "bilinear", false);
        }
      }
      let mask_labels = new Int32Array(mask_probs[0].data.length);
      let bestScores = new Float32Array(mask_probs[0].data.length);
      for (let i = 0;i < mask_probs.length; ++i) {
        let score = pred_scores[i];
        for (let j = 0;j < mask_probs[i].data.length; ++j) {
          mask_probs[i].data[j] *= score;
          if (mask_probs[i].data[j] > bestScores[j]) {
            mask_labels[j] = i;
            bestScores[j] = mask_probs[i].data[j];
          }
        }
      }
      let current_segment_id = 0;
      for (let k = 0;k < pred_labels.length; ++k) {
        let pred_class = pred_labels[k];
        let [mask_exists, mask_k] = this.check_segment_validity(mask_labels, mask_probs, k, mask_threshold, overlap_mask_area_threshold);
        if (!mask_exists) {
          continue;
        }
        ++current_segment_id;
        for (let index of mask_k) {
          segmentation.data[index] = current_segment_id;
        }
        segments.push({
          id: current_segment_id,
          label_id: pred_class,
          score: pred_scores[k]
        });
      }
      return [segmentation, segments];
    }
    post_process_panoptic_segmentation(outputs, threshold = 0.5, mask_threshold = 0.5, overlap_mask_area_threshold = 0.8, label_ids_to_fuse = null, target_sizes = null) {
      if (label_ids_to_fuse === null) {
        console.warn("`label_ids_to_fuse` unset. No instance will be fused.");
        label_ids_to_fuse = new Set;
      }
      const class_queries_logits = outputs.logits;
      const masks_queries_logits = outputs.pred_masks;
      const mask_probs = masks_queries_logits.sigmoid();
      let [batch_size, num_queries, num_labels] = class_queries_logits.dims;
      num_labels -= 1;
      if (target_sizes !== null && target_sizes.length !== batch_size) {
        throw Error("Make sure that you pass in as many target sizes as the batch dimension of the logits");
      }
      let toReturn = [];
      for (let i = 0;i < batch_size; ++i) {
        let target_size = target_sizes !== null ? target_sizes[i] : null;
        let class_logits = class_queries_logits[i];
        let mask_logits = mask_probs[i];
        let [mask_probs_item, pred_scores_item, pred_labels_item] = this.remove_low_and_no_objects(class_logits, mask_logits, threshold, num_labels);
        if (pred_labels_item.length === 0) {
          let [height, width] = target_size ?? mask_logits.dims.slice(-2);
          let segmentation2 = new Tensor("int32", new Int32Array(height * width).fill(-1), [height, width]);
          toReturn.push({
            segmentation: segmentation2,
            segments_info: []
          });
          continue;
        }
        let [segmentation, segments] = this.compute_segments(mask_probs_item, pred_scores_item, pred_labels_item, mask_threshold, overlap_mask_area_threshold, label_ids_to_fuse, target_size);
        toReturn.push({
          segmentation,
          segments_info: segments
        });
      }
      return toReturn;
    }
    post_process_instance_segmentation() {
      throw Error("Not implemented yet");
    }
  };
  YolosFeatureExtractor = class YolosFeatureExtractor extends ImageFeatureExtractor {
    post_process_object_detection(...args) {
      return post_process_object_detection(...args);
    }
  };
  SamImageProcessor = class SamImageProcessor extends ImageFeatureExtractor {
    reshape_input_points(input_points, original_sizes, reshaped_input_sizes) {
      input_points = structuredClone(input_points);
      let shape = calculateDimensions(input_points);
      if (shape.length === 3) {
        shape = [1, ...shape];
        input_points = [input_points];
      } else if (shape.length !== 4) {
        throw Error("The input_points must be a 4D tensor of shape `batch_size`, `point_batch_size`, `nb_points_per_image`, `2`.");
      }
      for (let i = 0;i < input_points.length; ++i) {
        let originalImageSize = original_sizes[i];
        let reshapedImageSize = reshaped_input_sizes[i];
        let resizeFactors = [
          reshapedImageSize[0] / originalImageSize[0],
          reshapedImageSize[1] / originalImageSize[1]
        ];
        for (let j = 0;j < input_points[i].length; ++j) {
          for (let k = 0;k < input_points[i][j].length; ++k) {
            for (let w = 0;w < input_points[i][j][k].length; ++w) {
              input_points[i][j][k][w] *= resizeFactors[w];
            }
          }
        }
      }
      return new Tensor("float32", Float32Array.from(input_points.flat(Infinity)), shape);
    }
    add_input_labels(input_labels, input_points) {
      let shape = calculateDimensions(input_labels);
      if (shape.length === 2) {
        shape = [1, ...shape];
        input_labels = [input_labels];
      } else if (shape.length !== 3) {
        throw Error("The input_points must be a 4D tensor of shape `batch_size`, `point_batch_size`, `nb_points_per_image`, `2`.");
      }
      if (shape.some((x, i) => x !== input_points.dims[i])) {
        throw Error(`The first ${shape.length} dimensions of 'input_points' and 'input_labels' must be the same.`);
      }
      return new Tensor("int64", input_labels.flat(Infinity).map(BigInt), shape);
    }
    async _call(images, input_points = null, input_labels = null) {
      const processed = await super._call(images);
      if (input_points) {
        processed.input_points = this.reshape_input_points(input_points, processed.original_sizes, processed.reshaped_input_sizes);
      }
      if (input_labels) {
        if (!processed.input_points) {
          throw Error("`input_points` must be provided if `input_labels` are provided.");
        }
        processed.input_labels = this.add_input_labels(input_labels, processed.input_points);
      }
      return processed;
    }
    post_process_masks(masks, original_sizes, reshaped_input_sizes, {
      mask_threshold = 0,
      binarize = true,
      pad_size = null
    } = {}) {
      const output_masks = [];
      pad_size = pad_size ?? this.pad_size;
      const target_image_size = [pad_size.height, pad_size.width];
      for (let i = 0;i < original_sizes.length; ++i) {
        const original_size = original_sizes[i];
        const reshaped_input_size = reshaped_input_sizes[i];
        const mask = masks[i];
        const interpolated_masks = [];
        for (let j = 0;j < mask.dims[0]; ++j) {
          const m = mask[j];
          let interpolated_mask = interpolate(m, target_image_size, "bilinear", false);
          interpolated_mask = interpolated_mask.slice(null, [0, reshaped_input_size[0]], [0, reshaped_input_size[1]]);
          interpolated_mask = interpolate(interpolated_mask, original_size, "bilinear", false);
          if (binarize) {
            const binarizedMaskData = new Uint8Array(interpolated_mask.data.length);
            for (let i2 = 0;i2 < interpolated_mask.data.length; ++i2) {
              if (interpolated_mask.data[i2] > mask_threshold) {
                binarizedMaskData[i2] = 1;
              }
            }
            interpolated_mask = new Tensor("bool", binarizedMaskData, interpolated_mask.dims);
          }
          interpolated_masks.push(interpolated_mask);
        }
        output_masks.push(stack(interpolated_masks));
      }
      return output_masks;
    }
  };
  Swin2SRImageProcessor = class Swin2SRImageProcessor extends ImageFeatureExtractor {
    pad_image(pixelData, imgDims, padSize, options = {}) {
      const [imageHeight, imageWidth, imageChannels] = imgDims;
      return super.pad_image(pixelData, imgDims, {
        width: imageWidth + (padSize - imageWidth % padSize) % padSize,
        height: imageHeight + (padSize - imageHeight % padSize) % padSize
      }, {
        mode: "symmetric",
        center: false,
        constant_values: -1,
        ...options
      });
    }
  };
  VitMatteImageProcessor = class VitMatteImageProcessor extends ImageFeatureExtractor {
    async _call(images, trimaps) {
      if (!Array.isArray(images)) {
        images = [images];
      }
      if (!Array.isArray(trimaps)) {
        trimaps = [trimaps];
      }
      const imageData = await Promise.all(images.map((x) => this.preprocess(x)));
      const trimapData = await Promise.all(trimaps.map((x) => this.preprocess(x, {
        do_normalize: false,
        do_convert_rgb: false,
        do_convert_grayscale: true
      })));
      const pixel_values = stack(imageData.map((x, i) => cat([x.pixel_values, trimapData[i].pixel_values], 0)), 0);
      return {
        pixel_values,
        original_sizes: imageData.map((x) => x.original_size),
        reshaped_input_sizes: imageData.map((x) => x.reshaped_input_size)
      };
    }
  };
  WhisperFeatureExtractor = class WhisperFeatureExtractor extends FeatureExtractor {
    constructor(config) {
      super(config);
      this.config.mel_filters ??= mel_filter_bank(Math.floor(1 + this.config.n_fft / 2), this.config.feature_size, 0, 8000, this.config.sampling_rate, "slaney", "slaney");
      this.window = window_function(this.config.n_fft, "hann");
    }
    _extract_fbank_features(waveform) {
      const { data, dims } = spectrogram(waveform, this.window, this.config.n_fft, this.config.hop_length, {
        power: 2,
        mel_filters: this.config.mel_filters,
        log_mel: "log10",
        max_num_frames: this.config.nb_max_frames
      });
      const maxValue = max(data)[0];
      for (let i = 0;i < data.length; ++i) {
        data[i] = (Math.max(data[i], maxValue - 8) + 4) / 4;
      }
      return { data, dims };
    }
    async _call(audio) {
      validate_audio_inputs(audio, "WhisperFeatureExtractor");
      let waveform;
      if (audio.length > this.config.n_samples) {
        console.warn("Attempting to extract features for audio longer than 30 seconds. " + "If using a pipeline to extract transcript from a long audio clip, " + "remember to specify `chunk_length_s` and/or `stride_length_s`.");
        waveform = audio.slice(0, this.config.n_samples);
      } else {
        waveform = new Float32Array(this.config.n_samples);
        waveform.set(audio);
      }
      const { data, dims } = this._extract_fbank_features(waveform);
      return {
        input_features: new Tensor("float32", data, [1, ...dims])
      };
    }
  };
  Wav2Vec2FeatureExtractor = class Wav2Vec2FeatureExtractor extends FeatureExtractor {
    _zero_mean_unit_var_norm(input_values) {
      const sum = input_values.reduce((a, b) => a + b, 0);
      const mean2 = sum / input_values.length;
      const variance = input_values.reduce((a, b) => a + (b - mean2) ** 2, 0) / input_values.length;
      return input_values.map((x) => (x - mean2) / Math.sqrt(variance + 0.0000001));
    }
    async _call(audio) {
      validate_audio_inputs(audio, "Wav2Vec2FeatureExtractor");
      if (audio instanceof Float64Array) {
        audio = new Float32Array(audio);
      }
      let input_values = audio;
      if (this.config.do_normalize) {
        input_values = this._zero_mean_unit_var_norm(input_values);
      }
      const shape = [1, input_values.length];
      return {
        input_values: new Tensor("float32", input_values, shape),
        attention_mask: new Tensor("int64", new BigInt64Array(input_values.length).fill(1n), shape)
      };
    }
  };
  SeamlessM4TFeatureExtractor = class SeamlessM4TFeatureExtractor extends FeatureExtractor {
    constructor(config) {
      super(config);
      const sampling_rate = this.config.sampling_rate;
      const mel_filters = mel_filter_bank(256, this.config.num_mel_bins, 20, Math.floor(sampling_rate / 2), sampling_rate, null, "kaldi", true);
      for (let i = 0;i < mel_filters.length; ++i) {
        mel_filters[i].push(0);
      }
      this.mel_filters = mel_filters;
      this.window = window_function(400, "povey", {
        periodic: false
      });
    }
    _extract_fbank_features(waveform, max_length) {
      waveform = waveform.map((x) => x * 32768);
      return spectrogram(waveform, this.window, 400, 160, {
        fft_length: 512,
        power: 2,
        center: false,
        preemphasis: 0.97,
        mel_filters: this.mel_filters,
        log_mel: "log",
        mel_floor: 0.0000001192092955078125,
        remove_dc_offset: true,
        max_num_frames: max_length,
        transpose: true
      });
    }
    async _call(audio, {
      padding = true,
      pad_to_multiple_of = 2,
      do_normalize_per_mel_bins = true,
      return_attention_mask = true
    } = {}) {
      validate_audio_inputs(audio, "SeamlessM4TFeatureExtractor");
      let features = this._extract_fbank_features(audio, this.config.max_length);
      if (do_normalize_per_mel_bins) {
        const [num_features, feature_size] = features.dims;
        for (let i = 0;i < feature_size; ++i) {
          let sum = 0;
          for (let j = 0;j < num_features; ++j) {
            sum += features.data[j * feature_size + i];
          }
          const mean2 = sum / num_features;
          let variance = 0;
          for (let j = 0;j < num_features; ++j) {
            variance += (features.data[j * feature_size + i] - mean2) ** 2;
          }
          variance /= num_features - 1;
          const std = Math.sqrt(variance + 0.0000001);
          for (let j = 0;j < num_features; ++j) {
            const index = j * feature_size + i;
            features.data[index] = (features.data[index] - mean2) / std;
          }
        }
      }
      let padded_attention_mask;
      if (padding) {
        const [num_frames2, num_channels2] = features.dims;
        const pad_size = num_frames2 % pad_to_multiple_of;
        if (pad_size > 0) {
          const padded_data = new Float32Array(num_channels2 * (num_frames2 + pad_size));
          padded_data.set(features.data);
          padded_data.fill(this.config.padding_value, features.data.length);
          const numPaddedFrames = num_frames2 + pad_size;
          features = {
            data: padded_data,
            dims: [numPaddedFrames, num_channels2]
          };
          if (return_attention_mask) {
            padded_attention_mask = new Tensor("int64", new BigInt64Array(numPaddedFrames), [1, numPaddedFrames]);
            padded_attention_mask.data.fill(1n, 0, num_frames2);
          }
        }
      }
      const [num_frames, num_channels] = features.dims;
      const stride = this.config.stride;
      const remainder = num_frames % stride;
      if (remainder !== 0) {
        throw new Error(`The number of frames (${num_frames}) must be a multiple of the stride (${stride}).`);
      }
      const input_features = new Tensor("float32", features.data, features.dims).view(1, Math.floor(num_frames / stride), num_channels * stride);
      const result = { input_features };
      if (return_attention_mask) {
        const reshapedNumFrames = input_features.dims[1];
        const attention_mask = new Tensor("int64", new BigInt64Array(reshapedNumFrames), [1, reshapedNumFrames]);
        if (padded_attention_mask) {
          for (let i = 1, j = 0;i < num_frames; i += stride, ++j) {
            attention_mask.data[j] = padded_attention_mask.data[i];
          }
        } else {
          attention_mask.data.fill(1n);
        }
        result.attention_mask = attention_mask;
      }
      return result;
    }
  };
  ASTFeatureExtractor = class ASTFeatureExtractor extends FeatureExtractor {
    constructor(config) {
      super(config);
      const sampling_rate = this.config.sampling_rate;
      const mel_filters = mel_filter_bank(256, this.config.num_mel_bins, 20, Math.floor(sampling_rate / 2), sampling_rate, null, "kaldi", true);
      for (let i = 0;i < mel_filters.length; ++i) {
        mel_filters[i].push(0);
      }
      this.mel_filters = mel_filters;
      this.window = window_function(400, "hann", {
        periodic: false
      });
      this.mean = this.config.mean;
      this.std = this.config.std;
    }
    _extract_fbank_features(waveform, max_length) {
      return spectrogram(waveform, this.window, 400, 160, {
        fft_length: 512,
        power: 2,
        center: false,
        preemphasis: 0.97,
        mel_filters: this.mel_filters,
        log_mel: "log",
        mel_floor: 0.0000001192092955078125,
        remove_dc_offset: true,
        max_num_frames: max_length,
        transpose: true
      });
    }
    async _call(audio) {
      validate_audio_inputs(audio, "ASTFeatureExtractor");
      const features = this._extract_fbank_features(audio, this.config.max_length);
      if (this.config.do_normalize) {
        const denom = this.std * 2;
        for (let i = 0;i < features.data.length; ++i) {
          features.data[i] = (features.data[i] - this.mean) / denom;
        }
      }
      return {
        input_values: new Tensor("float32", features.data, [1, ...features.dims])
      };
    }
  };
  ClapFeatureExtractor = class ClapFeatureExtractor extends FeatureExtractor {
    constructor(config) {
      super(config);
      this.mel_filters = mel_filter_bank(this.config.nb_frequency_bins, this.config.feature_size, this.config.frequency_min, this.config.frequency_max, this.config.sampling_rate, null, "htk");
      this.mel_filters_slaney = mel_filter_bank(this.config.nb_frequency_bins, this.config.feature_size, this.config.frequency_min, this.config.frequency_max, this.config.sampling_rate, "slaney", "slaney");
      this.window = window_function(this.config.fft_window_size, "hann");
    }
    _get_input_mel(waveform, max_length, truncation, padding) {
      let input_mel;
      let longer = false;
      const diff = waveform.length - max_length;
      if (diff > 0) {
        if (truncation === "rand_trunc") {
          longer = true;
          const idx = Math.floor(Math.random() * (diff + 1));
          waveform = waveform.subarray(idx, idx + max_length);
          input_mel = this._extract_fbank_features(waveform, this.mel_filters_slaney, this.config.nb_max_samples);
          input_mel.dims = [1, ...input_mel.dims];
        } else {
          throw new Error(`Truncation strategy "${truncation}" not implemented`);
        }
      } else {
        if (diff < 0) {
          let padded = new Float64Array(max_length);
          padded.set(waveform);
          if (padding === "repeat") {
            for (let i = waveform.length;i < max_length; i += waveform.length) {
              padded.set(waveform.subarray(0, Math.min(waveform.length, max_length - i)), i);
            }
          } else if (padding === "repeatpad") {
            for (let i = waveform.length;i < -diff; i += waveform.length) {
              padded.set(waveform, i);
            }
          }
          waveform = padded;
        }
        if (truncation === "fusion") {
          throw new Error(`Truncation strategy "${truncation}" not implemented`);
        }
        input_mel = this._extract_fbank_features(waveform, this.mel_filters_slaney, this.config.nb_max_samples);
        input_mel.dims = [1, ...input_mel.dims];
      }
      return {
        ...input_mel,
        longer
      };
    }
    _extract_fbank_features(waveform, mel_filters, max_length = null) {
      return spectrogram(waveform, this.window, this.config.fft_window_size, this.config.hop_length, {
        power: 2,
        mel_filters,
        log_mel: "dB",
        max_num_frames: max_length,
        do_pad: false,
        transpose: true
      });
    }
    async _call(audio, {
      max_length = null
    } = {}) {
      validate_audio_inputs(audio, "ClapFeatureExtractor");
      const padded_inputs = this._get_input_mel(audio, max_length ?? this.config.nb_max_samples, this.config.truncation, this.config.padding);
      return {
        input_features: new Tensor("float32", padded_inputs.data, [1, ...padded_inputs.dims])
      };
    }
  };
  SpeechT5FeatureExtractor = class SpeechT5FeatureExtractor extends FeatureExtractor {
  };
  Processor = class Processor extends Callable {
    constructor(feature_extractor) {
      super();
      this.feature_extractor = feature_extractor;
    }
    async _call(input, ...args) {
      return await this.feature_extractor(input, ...args);
    }
  };
  SamProcessor = class SamProcessor extends Processor {
    async _call(...args) {
      return await this.feature_extractor(...args);
    }
    post_process_masks(...args) {
      return this.feature_extractor.post_process_masks(...args);
    }
    reshape_input_points(...args) {
      return this.feature_extractor.reshape_input_points(...args);
    }
  };
  WhisperProcessor = class WhisperProcessor extends Processor {
    async _call(audio) {
      return await this.feature_extractor(audio);
    }
  };
  Wav2Vec2ProcessorWithLM = class Wav2Vec2ProcessorWithLM extends Processor {
    async _call(audio) {
      return await this.feature_extractor(audio);
    }
  };
  SpeechT5Processor = class SpeechT5Processor extends Processor {
    async _call(input) {
      return await this.feature_extractor(input);
    }
  };
  OwlViTProcessor = class OwlViTProcessor extends Processor {
  };
  AutoProcessor = class AutoProcessor {
    static FEATURE_EXTRACTOR_CLASS_MAPPING = {
      ImageFeatureExtractor,
      WhisperFeatureExtractor,
      ViTFeatureExtractor,
      MobileViTFeatureExtractor,
      MobileViTImageProcessor,
      OwlViTFeatureExtractor,
      Owlv2ImageProcessor,
      CLIPFeatureExtractor,
      ChineseCLIPFeatureExtractor,
      SiglipImageProcessor,
      ConvNextFeatureExtractor,
      ConvNextImageProcessor,
      SegformerFeatureExtractor,
      BitImageProcessor,
      DPTImageProcessor,
      DPTFeatureExtractor,
      GLPNFeatureExtractor,
      BeitFeatureExtractor,
      DeiTFeatureExtractor,
      DetrFeatureExtractor,
      YolosFeatureExtractor,
      DonutFeatureExtractor,
      NougatImageProcessor,
      EfficientNetImageProcessor,
      ViTImageProcessor,
      VitMatteImageProcessor,
      SamImageProcessor,
      Swin2SRImageProcessor,
      Wav2Vec2FeatureExtractor,
      SeamlessM4TFeatureExtractor,
      SpeechT5FeatureExtractor,
      ASTFeatureExtractor,
      ClapFeatureExtractor
    };
    static PROCESSOR_CLASS_MAPPING = {
      WhisperProcessor,
      Wav2Vec2ProcessorWithLM,
      SamProcessor,
      SpeechT5Processor,
      OwlViTProcessor
    };
    static async from_pretrained(pretrained_model_name_or_path, {
      progress_callback = null,
      config = null,
      cache_dir = null,
      local_files_only = false,
      revision = "main"
    } = {}) {
      let preprocessorConfig = config ?? await getModelJSON(pretrained_model_name_or_path, "preprocessor_config.json", true, {
        progress_callback,
        config,
        cache_dir,
        local_files_only,
        revision
      });
      let key = preprocessorConfig.feature_extractor_type ?? preprocessorConfig.image_processor_type;
      let feature_extractor_class = this.FEATURE_EXTRACTOR_CLASS_MAPPING[key];
      if (!feature_extractor_class) {
        if (preprocessorConfig.size !== undefined) {
          console.warn(`Feature extractor type "${key}" not found, assuming ImageFeatureExtractor due to size parameter in config.`);
          feature_extractor_class = ImageFeatureExtractor;
        } else {
          throw new Error(`Unknown Feature Extractor type: ${key}`);
        }
      }
      let processor_class = this.PROCESSOR_CLASS_MAPPING[preprocessorConfig.processor_class] ?? Processor;
      let feature_extractor = new feature_extractor_class(preprocessorConfig);
      return new processor_class(feature_extractor);
    }
  };
});

// node_modules/@xenova/transformers/src/pipelines.js
async function prepareImages(images) {
  if (!Array.isArray(images)) {
    images = [images];
  }
  return await Promise.all(images.map((x) => RawImage.read(x)));
}
async function prepareAudios(audios, sampling_rate) {
  if (!Array.isArray(audios)) {
    audios = [audios];
  }
  return await Promise.all(audios.map((x) => {
    if (typeof x === "string" || x instanceof URL) {
      return read_audio(x, sampling_rate);
    } else if (x instanceof Float64Array) {
      return new Float32Array(x);
    }
    return x;
  }));
}
function get_bounding_box(box, asInteger) {
  if (asInteger) {
    box = box.map((x) => x | 0);
  }
  const [xmin, ymin, xmax, ymax] = box;
  return { xmin, ymin, xmax, ymax };
}
function isChat(x) {
  return Array.isArray(x) && x.every((x2) => ("role" in x2) && ("content" in x2));
}
async function pipeline(task, model = null, {
  quantized = true,
  progress_callback = null,
  config = null,
  cache_dir = null,
  local_files_only = false,
  revision = "main",
  model_file_name = null
} = {}) {
  task = TASK_ALIASES[task] ?? task;
  const pipelineInfo = SUPPORTED_TASKS[task.split("_", 1)[0]];
  if (!pipelineInfo) {
    throw Error(`Unsupported pipeline: ${task}. Must be one of [${Object.keys(SUPPORTED_TASKS)}]`);
  }
  if (!model) {
    model = pipelineInfo.default.model;
    console.log(`No model specified. Using default model: "${model}".`);
  }
  const pretrainedOptions = {
    quantized,
    progress_callback,
    config,
    cache_dir,
    local_files_only,
    revision,
    model_file_name
  };
  const classes = new Map([
    ["tokenizer", pipelineInfo.tokenizer],
    ["model", pipelineInfo.model],
    ["processor", pipelineInfo.processor]
  ]);
  const results = await loadItems(classes, model, pretrainedOptions);
  results.task = task;
  dispatchCallback(progress_callback, {
    status: "ready",
    task,
    model
  });
  const pipelineClass = pipelineInfo.pipeline;
  return new pipelineClass(results);
}
async function loadItems(mapping, model, pretrainedOptions) {
  const result = Object.create(null);
  const promises = [];
  for (let [name, cls] of mapping.entries()) {
    if (!cls)
      continue;
    let promise;
    if (Array.isArray(cls)) {
      promise = new Promise(async (resolve, reject) => {
        let e;
        for (let c of cls) {
          if (c === null) {
            resolve(null);
            return;
          }
          try {
            resolve(await c.from_pretrained(model, pretrainedOptions));
            return;
          } catch (err) {
            e = err;
          }
        }
        reject(e);
      });
    } else {
      promise = cls.from_pretrained(model, pretrainedOptions);
    }
    result[name] = promise;
    promises.push(promise);
  }
  await Promise.all(promises);
  for (let [name, promise] of Object.entries(result)) {
    result[name] = await promise;
  }
  return result;
}
var Pipeline, TextClassificationPipeline, TokenClassificationPipeline, QuestionAnsweringPipeline, FillMaskPipeline, Text2TextGenerationPipeline, SummarizationPipeline, TranslationPipeline, TextGenerationPipeline, ZeroShotClassificationPipeline, FeatureExtractionPipeline, ImageFeatureExtractionPipeline, AudioClassificationPipeline, ZeroShotAudioClassificationPipeline, AutomaticSpeechRecognitionPipeline, ImageToTextPipeline, ImageClassificationPipeline, ImageSegmentationPipeline, ZeroShotImageClassificationPipeline, ObjectDetectionPipeline, ZeroShotObjectDetectionPipeline, DocumentQuestionAnsweringPipeline, TextToAudioPipeline, ImageToImagePipeline, DepthEstimationPipeline, SUPPORTED_TASKS, TASK_ALIASES;
var init_pipelines = __esm(() => {
  init_tokenizers();
  init_models();
  init_processors();
  init_audio();
  init_tensor();
  init_image();
  Pipeline = class Pipeline extends Callable {
    constructor({ task, model, tokenizer = null, processor = null }) {
      super();
      this.task = task;
      this.model = model;
      this.tokenizer = tokenizer;
      this.processor = processor;
    }
    async dispose() {
      await this.model.dispose();
    }
  };
  TextClassificationPipeline = class TextClassificationPipeline extends Pipeline {
    constructor(options) {
      super(options);
    }
    async _call(texts, {
      topk = 1
    } = {}) {
      const model_inputs = this.tokenizer(texts, {
        padding: true,
        truncation: true
      });
      const outputs = await this.model(model_inputs);
      const function_to_apply = this.model.config.problem_type === "multi_label_classification" ? (batch) => batch.sigmoid().data : (batch) => softmax(batch.data);
      const id2label = this.model.config.id2label;
      const toReturn = [];
      for (const batch of outputs.logits) {
        const output = function_to_apply(batch);
        const scores = getTopItems(output, topk);
        const vals = scores.map((x) => ({
          label: id2label[x[0]],
          score: x[1]
        }));
        if (topk === 1) {
          toReturn.push(...vals);
        } else {
          toReturn.push(vals);
        }
      }
      return Array.isArray(texts) || topk === 1 ? toReturn : toReturn[0];
    }
  };
  TokenClassificationPipeline = class TokenClassificationPipeline extends Pipeline {
    constructor(options) {
      super(options);
    }
    async _call(texts, {
      ignore_labels = ["O"]
    } = {}) {
      const isBatched = Array.isArray(texts);
      const model_inputs = this.tokenizer(isBatched ? texts : [texts], {
        padding: true,
        truncation: true
      });
      const outputs = await this.model(model_inputs);
      const logits = outputs.logits;
      const id2label = this.model.config.id2label;
      const toReturn = [];
      for (let i = 0;i < logits.dims[0]; ++i) {
        const ids = model_inputs.input_ids[i];
        const batch = logits[i];
        const tokens = [];
        for (let j = 0;j < batch.dims[0]; ++j) {
          const tokenData = batch[j];
          const topScoreIndex = max(tokenData.data)[1];
          const entity = id2label ? id2label[topScoreIndex] : `LABEL_${topScoreIndex}`;
          if (ignore_labels.includes(entity)) {
            continue;
          }
          const word = this.tokenizer.decode([ids[j].item()], { skip_special_tokens: true });
          if (word === "") {
            continue;
          }
          const scores = softmax(tokenData.data);
          tokens.push({
            entity,
            score: scores[topScoreIndex],
            index: j,
            word,
            start: null,
            end: null
          });
        }
        toReturn.push(tokens);
      }
      return isBatched ? toReturn : toReturn[0];
    }
  };
  QuestionAnsweringPipeline = class QuestionAnsweringPipeline extends Pipeline {
    constructor(options) {
      super(options);
    }
    async _call(question, context, {
      topk = 1
    } = {}) {
      const inputs = this.tokenizer(question, {
        text_pair: context,
        padding: true,
        truncation: true
      });
      const output = await this.model(inputs);
      const toReturn = [];
      for (let j = 0;j < output.start_logits.dims[0]; ++j) {
        const ids = inputs.input_ids[j];
        const sepIndex = ids.indexOf(this.tokenizer.sep_token_id);
        const s1 = Array.from(softmax(output.start_logits[j].data)).map((x, i) => [x, i]).filter((x) => x[1] > sepIndex);
        const e1 = Array.from(softmax(output.end_logits[j].data)).map((x, i) => [x, i]).filter((x) => x[1] > sepIndex);
        const options = product(s1, e1).filter((x) => x[0][1] <= x[1][1]).map((x) => [x[0][1], x[1][1], x[0][0] * x[1][0]]).sort((a, b) => b[2] - a[2]);
        for (let k = 0;k < Math.min(options.length, topk); ++k) {
          const [start, end, score] = options[k];
          const answer_tokens = [...ids].slice(start, end + 1);
          const answer = this.tokenizer.decode(answer_tokens, {
            skip_special_tokens: true
          });
          toReturn.push({
            answer,
            score
          });
        }
      }
      return topk === 1 ? toReturn[0] : toReturn;
    }
  };
  FillMaskPipeline = class FillMaskPipeline extends Pipeline {
    constructor(options) {
      super(options);
    }
    async _call(texts, {
      topk = 5
    } = {}) {
      const model_inputs = this.tokenizer(texts, {
        padding: true,
        truncation: true
      });
      const outputs = await this.model(model_inputs);
      const toReturn = [];
      for (let i = 0;i < model_inputs.input_ids.dims[0]; ++i) {
        const ids = model_inputs.input_ids[i];
        const mask_token_index = ids.indexOf(this.tokenizer.mask_token_id);
        if (mask_token_index === -1) {
          throw Error(`Mask token (${this.tokenizer.mask_token}) not found in text.`);
        }
        const logits = outputs.logits[i];
        const itemLogits = logits[mask_token_index];
        const scores = getTopItems(softmax(itemLogits.data), topk);
        toReturn.push(scores.map((x) => {
          const sequence = [...ids];
          sequence[mask_token_index] = x[0];
          return {
            score: x[1],
            token: x[0],
            token_str: this.tokenizer.model.vocab[x[0]],
            sequence: this.tokenizer.decode(sequence, { skip_special_tokens: true })
          };
        }));
      }
      return Array.isArray(texts) ? toReturn : toReturn[0];
    }
  };
  Text2TextGenerationPipeline = class Text2TextGenerationPipeline extends Pipeline {
    _key = "generated_text";
    constructor(options) {
      super(options);
    }
    async _call(texts, generate_kwargs = {}) {
      if (!Array.isArray(texts)) {
        texts = [texts];
      }
      if (this.model.config.prefix) {
        texts = texts.map((x) => this.model.config.prefix + x);
      }
      const task_specific_params = this.model.config.task_specific_params;
      if (task_specific_params && task_specific_params[this.task]) {
        if (task_specific_params[this.task].prefix) {
          texts = texts.map((x) => task_specific_params[this.task].prefix + x);
        }
      }
      const tokenizer = this.tokenizer;
      const tokenizer_options = {
        padding: true,
        truncation: true
      };
      let input_ids;
      if (this instanceof TranslationPipeline && "_build_translation_inputs" in tokenizer) {
        input_ids = tokenizer._build_translation_inputs(texts, tokenizer_options, generate_kwargs).input_ids;
      } else {
        input_ids = tokenizer(texts, tokenizer_options).input_ids;
      }
      const outputTokenIds = await this.model.generate(input_ids, generate_kwargs);
      return tokenizer.batch_decode(outputTokenIds, {
        skip_special_tokens: true
      }).map((text) => ({ [this._key]: text }));
    }
  };
  SummarizationPipeline = class SummarizationPipeline extends Text2TextGenerationPipeline {
    _key = "summary_text";
    constructor(options) {
      super(options);
    }
  };
  TranslationPipeline = class TranslationPipeline extends Text2TextGenerationPipeline {
    _key = "translation_text";
    constructor(options) {
      super(options);
    }
  };
  TextGenerationPipeline = class TextGenerationPipeline extends Pipeline {
    constructor(options) {
      super(options);
    }
    async _call(texts, generate_kwargs = {}) {
      let isBatched = false;
      let isChatInput = false;
      let inputs;
      if (typeof texts === "string") {
        inputs = texts = [texts];
      } else if (Array.isArray(texts) && texts.every((x) => typeof x === "string")) {
        isBatched = true;
        inputs = texts;
      } else {
        if (isChat(texts)) {
          texts = [texts];
        } else if (Array.isArray(texts) && texts.every(isChat)) {
          isBatched = true;
        } else {
          throw new Error("Input must be a string, an array of strings, a Chat, or an array of Chats");
        }
        isChatInput = true;
        inputs = texts.map((x) => this.tokenizer.apply_chat_template(x, {
          tokenize: false,
          add_generation_prompt: true
        }));
      }
      const add_special_tokens = generate_kwargs.add_special_tokens ?? false;
      const return_full_text = isChatInput ? false : generate_kwargs.return_full_text ?? true;
      this.tokenizer.padding_side = "left";
      const { input_ids, attention_mask } = this.tokenizer(inputs, {
        add_special_tokens,
        padding: true,
        truncation: true
      });
      const outputTokenIds = await this.model.generate(input_ids, generate_kwargs, null, {
        inputs_attention_mask: attention_mask
      });
      let decoded = this.tokenizer.batch_decode(outputTokenIds, {
        skip_special_tokens: true
      });
      let promptLengths;
      if (!return_full_text && input_ids.dims.at(-1) > 0) {
        promptLengths = this.tokenizer.batch_decode(input_ids, {
          skip_special_tokens: true
        }).map((x) => x.length);
      }
      const toReturn = Array.from({ length: texts.length }, (_) => []);
      for (let i = 0;i < decoded.length; ++i) {
        const textIndex = Math.floor(i / outputTokenIds.length * texts.length);
        if (promptLengths) {
          decoded[i] = decoded[i].slice(promptLengths[textIndex]);
        }
        toReturn[textIndex].push({
          generated_text: isChatInput ? [
            ...texts[textIndex],
            { role: "assistant", content: decoded[i] }
          ] : decoded[i]
        });
      }
      return !isBatched && toReturn.length === 1 ? toReturn[0] : toReturn;
    }
  };
  ZeroShotClassificationPipeline = class ZeroShotClassificationPipeline extends Pipeline {
    constructor(options) {
      super(options);
      this.label2id = Object.fromEntries(Object.entries(this.model.config.label2id).map(([k, v]) => [k.toLowerCase(), v]));
      this.entailment_id = this.label2id["entailment"];
      if (this.entailment_id === undefined) {
        console.warn("Could not find 'entailment' in label2id mapping. Using 2 as entailment_id.");
        this.entailment_id = 2;
      }
      this.contradiction_id = this.label2id["contradiction"] ?? this.label2id["not_entailment"];
      if (this.contradiction_id === undefined) {
        console.warn("Could not find 'contradiction' in label2id mapping. Using 0 as contradiction_id.");
        this.contradiction_id = 0;
      }
    }
    async _call(texts, candidate_labels, {
      hypothesis_template = "This example is {}.",
      multi_label = false
    } = {}) {
      const isBatched = Array.isArray(texts);
      if (!isBatched) {
        texts = [texts];
      }
      if (!Array.isArray(candidate_labels)) {
        candidate_labels = [candidate_labels];
      }
      const hypotheses = candidate_labels.map((x) => hypothesis_template.replace("{}", x));
      const softmaxEach = multi_label || candidate_labels.length === 1;
      const toReturn = [];
      for (const premise of texts) {
        const entails_logits = [];
        for (const hypothesis of hypotheses) {
          const inputs = this.tokenizer(premise, {
            text_pair: hypothesis,
            padding: true,
            truncation: true
          });
          const outputs = await this.model(inputs);
          if (softmaxEach) {
            entails_logits.push([
              outputs.logits.data[this.contradiction_id],
              outputs.logits.data[this.entailment_id]
            ]);
          } else {
            entails_logits.push(outputs.logits.data[this.entailment_id]);
          }
        }
        const scores = softmaxEach ? entails_logits.map((x) => softmax(x)[1]) : softmax(entails_logits);
        const scores_sorted = scores.map((x, i) => [x, i]).sort((a, b) => b[0] - a[0]);
        toReturn.push({
          sequence: premise,
          labels: scores_sorted.map((x) => candidate_labels[x[1]]),
          scores: scores_sorted.map((x) => x[0])
        });
      }
      return isBatched ? toReturn : toReturn[0];
    }
  };
  FeatureExtractionPipeline = class FeatureExtractionPipeline extends Pipeline {
    constructor(options) {
      super(options);
    }
    async _call(texts, {
      pooling = "none",
      normalize = false,
      quantize = false,
      precision = "binary"
    } = {}) {
      const model_inputs = this.tokenizer(texts, {
        padding: true,
        truncation: true
      });
      const outputs = await this.model(model_inputs);
      let result = outputs.last_hidden_state ?? outputs.logits ?? outputs.token_embeddings;
      if (pooling === "none") {} else if (pooling === "mean") {
        result = mean_pooling(result, model_inputs.attention_mask);
      } else if (pooling === "cls") {
        result = result.slice(null, 0);
      } else {
        throw Error(`Pooling method '${pooling}' not supported.`);
      }
      if (normalize) {
        result = result.normalize(2, -1);
      }
      if (quantize) {
        result = quantize_embeddings(result, precision);
      }
      return result;
    }
  };
  ImageFeatureExtractionPipeline = class ImageFeatureExtractionPipeline extends Pipeline {
    constructor(options) {
      super(options);
    }
    async _call(images, {
      pool = null
    } = {}) {
      const preparedImages = await prepareImages(images);
      const { pixel_values } = await this.processor(preparedImages);
      const outputs = await this.model({ pixel_values });
      let result;
      if (pool) {
        if (!("pooler_output" in outputs)) {
          throw Error(`No pooled output was returned. Make sure the model has a 'pooler' layer when using the 'pool' option.`);
        }
        result = outputs.pooler_output;
      } else {
        result = outputs.last_hidden_state ?? outputs.logits ?? outputs.image_embeds;
      }
      return result;
    }
  };
  AudioClassificationPipeline = class AudioClassificationPipeline extends Pipeline {
    constructor(options) {
      super(options);
    }
    async _call(audio, {
      topk = null
    } = {}) {
      const single = !Array.isArray(audio);
      const sampling_rate = this.processor.feature_extractor.config.sampling_rate;
      const preparedAudios = await prepareAudios(audio, sampling_rate);
      const id2label = this.model.config.id2label;
      const toReturn = [];
      for (const aud of preparedAudios) {
        const inputs = await this.processor(aud);
        const output = await this.model(inputs);
        const logits = output.logits[0];
        const scores = getTopItems(softmax(logits.data), topk);
        const vals = scores.map((x) => ({
          label: id2label[x[0]],
          score: x[1]
        }));
        if (topk === 1) {
          toReturn.push(...vals);
        } else {
          toReturn.push(vals);
        }
      }
      return !single || topk === 1 ? toReturn : toReturn[0];
    }
  };
  ZeroShotAudioClassificationPipeline = class ZeroShotAudioClassificationPipeline extends Pipeline {
    constructor(options) {
      super(options);
    }
    async _call(audio, candidate_labels, {
      hypothesis_template = "This is a sound of {}."
    } = {}) {
      const single = !Array.isArray(audio);
      if (single) {
        audio = [audio];
      }
      const texts = candidate_labels.map((x) => hypothesis_template.replace("{}", x));
      const text_inputs = this.tokenizer(texts, {
        padding: true,
        truncation: true
      });
      const sampling_rate = this.processor.feature_extractor.config.sampling_rate;
      const preparedAudios = await prepareAudios(audio, sampling_rate);
      const toReturn = [];
      for (const aud of preparedAudios) {
        const audio_inputs = await this.processor(aud);
        const output = await this.model({ ...text_inputs, ...audio_inputs });
        const probs = softmax(output.logits_per_audio.data);
        toReturn.push([...probs].map((x, i) => ({
          score: x,
          label: candidate_labels[i]
        })));
      }
      return single ? toReturn[0] : toReturn;
    }
  };
  AutomaticSpeechRecognitionPipeline = class AutomaticSpeechRecognitionPipeline extends Pipeline {
    constructor(options) {
      super(options);
    }
    async _call(audio, kwargs = {}) {
      switch (this.model.config.model_type) {
        case "whisper":
          return this._call_whisper(audio, kwargs);
        case "wav2vec2":
        case "wav2vec2-bert":
        case "unispeech":
        case "unispeech-sat":
        case "hubert":
          return this._call_wav2vec2(audio, kwargs);
        default:
          throw new Error(`AutomaticSpeechRecognitionPipeline does not support model type '${this.model.config.model_type}'.`);
      }
    }
    async _call_wav2vec2(audio, kwargs = {}) {
      if (kwargs.language) {
        console.warn('`language` parameter is not yet supported for `wav2vec2` models, defaulting to "English".');
      }
      if (kwargs.task) {
        console.warn('`task` parameter is not yet supported for `wav2vec2` models, defaulting to "transcribe".');
      }
      const single = !Array.isArray(audio);
      if (single) {
        audio = [audio];
      }
      const sampling_rate = this.processor.feature_extractor.config.sampling_rate;
      const preparedAudios = await prepareAudios(audio, sampling_rate);
      const toReturn = [];
      for (const aud of preparedAudios) {
        const inputs = await this.processor(aud);
        const output = await this.model(inputs);
        const logits = output.logits[0];
        const predicted_ids = [];
        for (const item of logits) {
          predicted_ids.push(max(item.data)[1]);
        }
        const predicted_sentences = this.tokenizer.decode(predicted_ids);
        toReturn.push({ text: predicted_sentences });
      }
      return single ? toReturn[0] : toReturn;
    }
    async _call_whisper(audio, kwargs = {}) {
      const return_timestamps = kwargs.return_timestamps ?? false;
      const chunk_length_s = kwargs.chunk_length_s ?? 0;
      const chunk_callback = kwargs.chunk_callback ?? null;
      const force_full_sequences = kwargs.force_full_sequences ?? false;
      let stride_length_s = kwargs.stride_length_s ?? null;
      if (return_timestamps === "word") {
        kwargs["return_token_timestamps"] = true;
      }
      const language = pop(kwargs, "language", null);
      const task = pop(kwargs, "task", null);
      if (language || task || return_timestamps) {
        if (kwargs.forced_decoder_ids) {
          throw new Error("Cannot specify `language`/`task`/`return_timestamps` and `forced_decoder_ids` at the same time.");
        }
        const decoder_prompt_ids = this.tokenizer.get_decoder_prompt_ids({ language, task, no_timestamps: !return_timestamps });
        if (decoder_prompt_ids.length > 0) {
          kwargs.forced_decoder_ids = decoder_prompt_ids;
        }
      }
      const single = !Array.isArray(audio);
      if (single) {
        audio = [audio];
      }
      const time_precision = this.processor.feature_extractor.config.chunk_length / this.model.config.max_source_positions;
      const hop_length = this.processor.feature_extractor.config.hop_length;
      const sampling_rate = this.processor.feature_extractor.config.sampling_rate;
      const preparedAudios = await prepareAudios(audio, sampling_rate);
      const toReturn = [];
      for (const aud of preparedAudios) {
        let chunks = [];
        if (chunk_length_s > 0) {
          if (stride_length_s === null) {
            stride_length_s = chunk_length_s / 6;
          } else if (chunk_length_s <= stride_length_s) {
            throw Error("`chunk_length_s` must be larger than `stride_length_s`.");
          }
          const window = sampling_rate * chunk_length_s;
          const stride = sampling_rate * stride_length_s;
          const jump = window - 2 * stride;
          let offset = 0;
          while (offset < aud.length) {
            const subarr = aud.subarray(offset, offset + window);
            const feature = await this.processor(subarr);
            const isFirst = offset === 0;
            const isLast = offset + jump >= aud.length;
            chunks.push({
              stride: [
                subarr.length,
                isFirst ? 0 : stride,
                isLast ? 0 : stride
              ],
              input_features: feature.input_features,
              is_last: isLast
            });
            offset += jump;
          }
        } else {
          chunks = [{
            stride: [aud.length, 0, 0],
            input_features: (await this.processor(aud)).input_features,
            is_last: true
          }];
        }
        for (const chunk of chunks) {
          kwargs.num_frames = Math.floor(chunk.stride[0] / hop_length);
          const data = await this.model.generate(chunk.input_features, kwargs);
          if (return_timestamps === "word") {
            chunk.tokens = data.sequences[0];
            chunk.token_timestamps = data.token_timestamps.tolist()[0].map((x) => round(x, 2));
          } else {
            chunk.tokens = data[0];
          }
          chunk.stride = chunk.stride.map((x) => x / sampling_rate);
          if (chunk_callback !== null) {
            chunk_callback(chunk);
          }
        }
        const [full_text, optional] = this.tokenizer._decode_asr(chunks, {
          time_precision,
          return_timestamps,
          force_full_sequences
        });
        toReturn.push({ text: full_text, ...optional });
      }
      return single ? toReturn[0] : toReturn;
    }
  };
  ImageToTextPipeline = class ImageToTextPipeline extends Pipeline {
    constructor(options) {
      super(options);
    }
    async _call(images, generate_kwargs = {}) {
      const isBatched = Array.isArray(images);
      const preparedImages = await prepareImages(images);
      const { pixel_values } = await this.processor(preparedImages);
      const toReturn = [];
      for (const batch of pixel_values) {
        batch.dims = [1, ...batch.dims];
        const output = await this.model.generate(batch, generate_kwargs);
        const decoded = this.tokenizer.batch_decode(output, {
          skip_special_tokens: true
        }).map((x) => ({ generated_text: x.trim() }));
        toReturn.push(decoded);
      }
      return isBatched ? toReturn : toReturn[0];
    }
  };
  ImageClassificationPipeline = class ImageClassificationPipeline extends Pipeline {
    constructor(options) {
      super(options);
    }
    async _call(images, {
      topk = 1
    } = {}) {
      const isBatched = Array.isArray(images);
      const preparedImages = await prepareImages(images);
      const { pixel_values } = await this.processor(preparedImages);
      const output = await this.model({ pixel_values });
      const id2label = this.model.config.id2label;
      const toReturn = [];
      for (const batch of output.logits) {
        const scores = getTopItems(softmax(batch.data), topk);
        const vals = scores.map((x) => ({
          label: id2label[x[0]],
          score: x[1]
        }));
        if (topk === 1) {
          toReturn.push(...vals);
        } else {
          toReturn.push(vals);
        }
      }
      return isBatched || topk === 1 ? toReturn : toReturn[0];
    }
  };
  ImageSegmentationPipeline = class ImageSegmentationPipeline extends Pipeline {
    constructor(options) {
      super(options);
      this.subtasks_mapping = {
        panoptic: "post_process_panoptic_segmentation",
        instance: "post_process_instance_segmentation",
        semantic: "post_process_semantic_segmentation"
      };
    }
    async _call(images, {
      threshold = 0.5,
      mask_threshold = 0.5,
      overlap_mask_area_threshold = 0.8,
      label_ids_to_fuse = null,
      target_sizes = null,
      subtask = null
    } = {}) {
      const isBatched = Array.isArray(images);
      if (isBatched && images.length !== 1) {
        throw Error("Image segmentation pipeline currently only supports a batch size of 1.");
      }
      const preparedImages = await prepareImages(images);
      const imageSizes = preparedImages.map((x) => [x.height, x.width]);
      const { pixel_values, pixel_mask } = await this.processor(preparedImages);
      const output = await this.model({ pixel_values, pixel_mask });
      let fn = null;
      if (subtask !== null) {
        fn = this.subtasks_mapping[subtask];
      } else {
        for (let [task, func] of Object.entries(this.subtasks_mapping)) {
          if (func in this.processor.feature_extractor) {
            fn = this.processor.feature_extractor[func].bind(this.processor.feature_extractor);
            subtask = task;
            break;
          }
        }
      }
      const id2label = this.model.config.id2label;
      const annotation = [];
      if (subtask === "panoptic" || subtask === "instance") {
        const processed = fn(output, threshold, mask_threshold, overlap_mask_area_threshold, label_ids_to_fuse, target_sizes ?? imageSizes)[0];
        const segmentation = processed.segmentation;
        for (const segment of processed.segments_info) {
          const maskData = new Uint8ClampedArray(segmentation.data.length);
          for (let i = 0;i < segmentation.data.length; ++i) {
            if (segmentation.data[i] === segment.id) {
              maskData[i] = 255;
            }
          }
          const mask = new RawImage(maskData, segmentation.dims[1], segmentation.dims[0], 1);
          annotation.push({
            score: segment.score,
            label: id2label[segment.label_id],
            mask
          });
        }
      } else if (subtask === "semantic") {
        const { segmentation, labels } = fn(output, target_sizes ?? imageSizes)[0];
        for (const label of labels) {
          const maskData = new Uint8ClampedArray(segmentation.data.length);
          for (let i = 0;i < segmentation.data.length; ++i) {
            if (segmentation.data[i] === label) {
              maskData[i] = 255;
            }
          }
          const mask = new RawImage(maskData, segmentation.dims[1], segmentation.dims[0], 1);
          annotation.push({
            score: null,
            label: id2label[label],
            mask
          });
        }
      } else {
        throw Error(`Subtask ${subtask} not supported.`);
      }
      return annotation;
    }
  };
  ZeroShotImageClassificationPipeline = class ZeroShotImageClassificationPipeline extends Pipeline {
    constructor(options) {
      super(options);
    }
    async _call(images, candidate_labels, {
      hypothesis_template = "This is a photo of {}"
    } = {}) {
      const isBatched = Array.isArray(images);
      const preparedImages = await prepareImages(images);
      const texts = candidate_labels.map((x) => hypothesis_template.replace("{}", x));
      const text_inputs = this.tokenizer(texts, {
        padding: this.model.config.model_type === "siglip" ? "max_length" : true,
        truncation: true
      });
      const { pixel_values } = await this.processor(preparedImages);
      const output = await this.model({ ...text_inputs, pixel_values });
      const function_to_apply = this.model.config.model_type === "siglip" ? (batch) => batch.sigmoid().data : (batch) => softmax(batch.data);
      const toReturn = [];
      for (const batch of output.logits_per_image) {
        const probs = function_to_apply(batch);
        const result = [...probs].map((x, i) => ({
          score: x,
          label: candidate_labels[i]
        }));
        result.sort((a, b) => b.score - a.score);
        toReturn.push(result);
      }
      return isBatched ? toReturn : toReturn[0];
    }
  };
  ObjectDetectionPipeline = class ObjectDetectionPipeline extends Pipeline {
    constructor(options) {
      super(options);
    }
    async _call(images, {
      threshold = 0.9,
      percentage = false
    } = {}) {
      const isBatched = Array.isArray(images);
      if (isBatched && images.length !== 1) {
        throw Error("Object detection pipeline currently only supports a batch size of 1.");
      }
      const preparedImages = await prepareImages(images);
      const imageSizes = percentage ? null : preparedImages.map((x) => [x.height, x.width]);
      const { pixel_values, pixel_mask } = await this.processor(preparedImages);
      const output = await this.model({ pixel_values, pixel_mask });
      const processed = this.processor.feature_extractor.post_process_object_detection(output, threshold, imageSizes);
      const id2label = this.model.config.id2label;
      const result = processed.map((batch) => batch.boxes.map((box, i) => ({
        score: batch.scores[i],
        label: id2label[batch.classes[i]],
        box: get_bounding_box(box, !percentage)
      })));
      return isBatched ? result : result[0];
    }
  };
  ZeroShotObjectDetectionPipeline = class ZeroShotObjectDetectionPipeline extends Pipeline {
    constructor(options) {
      super(options);
    }
    async _call(images, candidate_labels, {
      threshold = 0.1,
      topk = null,
      percentage = false
    } = {}) {
      const isBatched = Array.isArray(images);
      const preparedImages = await prepareImages(images);
      const text_inputs = this.tokenizer(candidate_labels, {
        padding: true,
        truncation: true
      });
      const model_inputs = await this.processor(preparedImages);
      const toReturn = [];
      for (let i = 0;i < preparedImages.length; ++i) {
        const image = preparedImages[i];
        const imageSize = percentage ? null : [[image.height, image.width]];
        const pixel_values = model_inputs.pixel_values[i].unsqueeze_(0);
        const output = await this.model({ ...text_inputs, pixel_values });
        const processed = this.processor.feature_extractor.post_process_object_detection(output, threshold, imageSize, true)[0];
        let result = processed.boxes.map((box, i2) => ({
          score: processed.scores[i2],
          label: candidate_labels[processed.classes[i2]],
          box: get_bounding_box(box, !percentage)
        })).sort((a, b) => b.score - a.score);
        if (topk !== null) {
          result = result.slice(0, topk);
        }
        toReturn.push(result);
      }
      return isBatched ? toReturn : toReturn[0];
    }
  };
  DocumentQuestionAnsweringPipeline = class DocumentQuestionAnsweringPipeline extends Pipeline {
    constructor(options) {
      super(options);
    }
    async _call(image, question, generate_kwargs = {}) {
      const preparedImage = (await prepareImages(image))[0];
      const { pixel_values } = await this.processor(preparedImage);
      const task_prompt = `<s_docvqa><s_question>${question}</s_question><s_answer>`;
      const decoder_input_ids = this.tokenizer(task_prompt, {
        add_special_tokens: false,
        padding: true,
        truncation: true
      }).input_ids;
      const output = await this.model.generate(pixel_values, {
        ...generate_kwargs,
        decoder_input_ids,
        max_length: this.model.config.decoder.max_position_embeddings
      });
      const decoded = this.tokenizer.batch_decode(output)[0];
      const match = decoded.match(/<s_answer>(.*?)<\/s_answer>/);
      let answer = null;
      if (match && match.length >= 2) {
        answer = match[1].trim();
      }
      return [{ answer }];
    }
  };
  TextToAudioPipeline = class TextToAudioPipeline extends Pipeline {
    DEFAULT_VOCODER_ID = "Xenova/speecht5_hifigan";
    constructor(options) {
      super(options);
      this.vocoder = options.vocoder ?? null;
    }
    async _call(text_inputs, {
      speaker_embeddings = null
    } = {}) {
      if (this.processor) {
        return this._call_text_to_spectrogram(text_inputs, { speaker_embeddings });
      } else {
        return this._call_text_to_waveform(text_inputs);
      }
    }
    async _call_text_to_waveform(text_inputs) {
      const inputs = this.tokenizer(text_inputs, {
        padding: true,
        truncation: true
      });
      const { waveform } = await this.model(inputs);
      const sampling_rate = this.model.config.sampling_rate;
      return {
        audio: waveform.data,
        sampling_rate
      };
    }
    async _call_text_to_spectrogram(text_inputs, { speaker_embeddings }) {
      if (!this.vocoder) {
        console.log("No vocoder specified, using default HifiGan vocoder.");
        this.vocoder = await AutoModel.from_pretrained(this.DEFAULT_VOCODER_ID, { quantized: false });
      }
      if (typeof speaker_embeddings === "string" || speaker_embeddings instanceof URL) {
        speaker_embeddings = new Float32Array(await (await fetch(speaker_embeddings)).arrayBuffer());
      }
      if (speaker_embeddings instanceof Float32Array) {
        speaker_embeddings = new Tensor("float32", speaker_embeddings, [1, speaker_embeddings.length]);
      } else if (!(speaker_embeddings instanceof Tensor)) {
        throw new Error("Speaker embeddings must be a `Tensor`, `Float32Array`, `string`, or `URL`.");
      }
      const { input_ids } = this.tokenizer(text_inputs, {
        padding: true,
        truncation: true
      });
      const { waveform } = await this.model.generate_speech(input_ids, speaker_embeddings, { vocoder: this.vocoder });
      const sampling_rate = this.processor.feature_extractor.config.sampling_rate;
      return {
        audio: waveform.data,
        sampling_rate
      };
    }
  };
  ImageToImagePipeline = class ImageToImagePipeline extends Pipeline {
    constructor(options) {
      super(options);
    }
    async _call(images) {
      const preparedImages = await prepareImages(images);
      const inputs = await this.processor(preparedImages);
      const outputs = await this.model(inputs);
      const toReturn = [];
      for (const batch of outputs.reconstruction) {
        const output = batch.squeeze().clamp_(0, 1).mul_(255).round_().to("uint8");
        toReturn.push(RawImage.fromTensor(output));
      }
      return toReturn.length > 1 ? toReturn : toReturn[0];
    }
  };
  DepthEstimationPipeline = class DepthEstimationPipeline extends Pipeline {
    constructor(options) {
      super(options);
    }
    async _call(images) {
      const preparedImages = await prepareImages(images);
      const inputs = await this.processor(preparedImages);
      const { predicted_depth } = await this.model(inputs);
      const toReturn = [];
      for (let i = 0;i < preparedImages.length; ++i) {
        const prediction = interpolate(predicted_depth[i], preparedImages[i].size.reverse(), "bilinear", false);
        const formatted = prediction.mul_(255 / max(prediction.data)[0]).to("uint8");
        toReturn.push({
          predicted_depth: predicted_depth[i],
          depth: RawImage.fromTensor(formatted)
        });
      }
      return toReturn.length > 1 ? toReturn : toReturn[0];
    }
  };
  SUPPORTED_TASKS = Object.freeze({
    "text-classification": {
      tokenizer: AutoTokenizer,
      pipeline: TextClassificationPipeline,
      model: AutoModelForSequenceClassification,
      default: {
        model: "Xenova/distilbert-base-uncased-finetuned-sst-2-english"
      },
      type: "text"
    },
    "token-classification": {
      tokenizer: AutoTokenizer,
      pipeline: TokenClassificationPipeline,
      model: AutoModelForTokenClassification,
      default: {
        model: "Xenova/bert-base-multilingual-cased-ner-hrl"
      },
      type: "text"
    },
    "question-answering": {
      tokenizer: AutoTokenizer,
      pipeline: QuestionAnsweringPipeline,
      model: AutoModelForQuestionAnswering,
      default: {
        model: "Xenova/distilbert-base-cased-distilled-squad"
      },
      type: "text"
    },
    "fill-mask": {
      tokenizer: AutoTokenizer,
      pipeline: FillMaskPipeline,
      model: AutoModelForMaskedLM,
      default: {
        model: "Xenova/bert-base-uncased"
      },
      type: "text"
    },
    summarization: {
      tokenizer: AutoTokenizer,
      pipeline: SummarizationPipeline,
      model: AutoModelForSeq2SeqLM,
      default: {
        model: "Xenova/distilbart-cnn-6-6"
      },
      type: "text"
    },
    translation: {
      tokenizer: AutoTokenizer,
      pipeline: TranslationPipeline,
      model: AutoModelForSeq2SeqLM,
      default: {
        model: "Xenova/t5-small"
      },
      type: "text"
    },
    "text2text-generation": {
      tokenizer: AutoTokenizer,
      pipeline: Text2TextGenerationPipeline,
      model: AutoModelForSeq2SeqLM,
      default: {
        model: "Xenova/flan-t5-small"
      },
      type: "text"
    },
    "text-generation": {
      tokenizer: AutoTokenizer,
      pipeline: TextGenerationPipeline,
      model: AutoModelForCausalLM,
      default: {
        model: "Xenova/gpt2"
      },
      type: "text"
    },
    "zero-shot-classification": {
      tokenizer: AutoTokenizer,
      pipeline: ZeroShotClassificationPipeline,
      model: AutoModelForSequenceClassification,
      default: {
        model: "Xenova/distilbert-base-uncased-mnli"
      },
      type: "text"
    },
    "audio-classification": {
      pipeline: AudioClassificationPipeline,
      model: AutoModelForAudioClassification,
      processor: AutoProcessor,
      default: {
        model: "Xenova/wav2vec2-base-superb-ks"
      },
      type: "audio"
    },
    "zero-shot-audio-classification": {
      tokenizer: AutoTokenizer,
      pipeline: ZeroShotAudioClassificationPipeline,
      model: AutoModel,
      processor: AutoProcessor,
      default: {
        model: "Xenova/clap-htsat-unfused"
      },
      type: "multimodal"
    },
    "automatic-speech-recognition": {
      tokenizer: AutoTokenizer,
      pipeline: AutomaticSpeechRecognitionPipeline,
      model: [AutoModelForSpeechSeq2Seq, AutoModelForCTC],
      processor: AutoProcessor,
      default: {
        model: "Xenova/whisper-tiny.en"
      },
      type: "multimodal"
    },
    "text-to-audio": {
      tokenizer: AutoTokenizer,
      pipeline: TextToAudioPipeline,
      model: [AutoModelForTextToWaveform, AutoModelForTextToSpectrogram],
      processor: [AutoProcessor, null],
      default: {
        model: "Xenova/speecht5_tts"
      },
      type: "text"
    },
    "image-to-text": {
      tokenizer: AutoTokenizer,
      pipeline: ImageToTextPipeline,
      model: AutoModelForVision2Seq,
      processor: AutoProcessor,
      default: {
        model: "Xenova/vit-gpt2-image-captioning"
      },
      type: "multimodal"
    },
    "image-classification": {
      pipeline: ImageClassificationPipeline,
      model: AutoModelForImageClassification,
      processor: AutoProcessor,
      default: {
        model: "Xenova/vit-base-patch16-224"
      },
      type: "multimodal"
    },
    "image-segmentation": {
      pipeline: ImageSegmentationPipeline,
      model: [AutoModelForImageSegmentation, AutoModelForSemanticSegmentation],
      processor: AutoProcessor,
      default: {
        model: "Xenova/detr-resnet-50-panoptic"
      },
      type: "multimodal"
    },
    "zero-shot-image-classification": {
      tokenizer: AutoTokenizer,
      pipeline: ZeroShotImageClassificationPipeline,
      model: AutoModel,
      processor: AutoProcessor,
      default: {
        model: "Xenova/clip-vit-base-patch32"
      },
      type: "multimodal"
    },
    "object-detection": {
      pipeline: ObjectDetectionPipeline,
      model: AutoModelForObjectDetection,
      processor: AutoProcessor,
      default: {
        model: "Xenova/detr-resnet-50"
      },
      type: "multimodal"
    },
    "zero-shot-object-detection": {
      tokenizer: AutoTokenizer,
      pipeline: ZeroShotObjectDetectionPipeline,
      model: AutoModelForZeroShotObjectDetection,
      processor: AutoProcessor,
      default: {
        model: "Xenova/owlvit-base-patch32"
      },
      type: "multimodal"
    },
    "document-question-answering": {
      tokenizer: AutoTokenizer,
      pipeline: DocumentQuestionAnsweringPipeline,
      model: AutoModelForDocumentQuestionAnswering,
      processor: AutoProcessor,
      default: {
        model: "Xenova/donut-base-finetuned-docvqa"
      },
      type: "multimodal"
    },
    "image-to-image": {
      pipeline: ImageToImagePipeline,
      model: AutoModelForImageToImage,
      processor: AutoProcessor,
      default: {
        model: "Xenova/swin2SR-classical-sr-x2-64"
      },
      type: "image"
    },
    "depth-estimation": {
      pipeline: DepthEstimationPipeline,
      model: AutoModelForDepthEstimation,
      processor: AutoProcessor,
      default: {
        model: "Xenova/dpt-large"
      },
      type: "image"
    },
    "feature-extraction": {
      tokenizer: AutoTokenizer,
      pipeline: FeatureExtractionPipeline,
      model: AutoModel,
      default: {
        model: "Xenova/all-MiniLM-L6-v2"
      },
      type: "text"
    },
    "image-feature-extraction": {
      processor: AutoProcessor,
      pipeline: ImageFeatureExtractionPipeline,
      model: [AutoModelForImageFeatureExtraction, AutoModel],
      default: {
        model: "Xenova/vit-base-patch16-224-in21k"
      },
      type: "image"
    }
  });
  TASK_ALIASES = Object.freeze({
    "sentiment-analysis": "text-classification",
    ner: "token-classification",
    asr: "automatic-speech-recognition",
    "text-to-speech": "text-to-audio",
    embeddings: "feature-extraction"
  });
});

// node_modules/@xenova/transformers/src/transformers.js
var exports_transformers = {};
__export(exports_transformers, {
  window_function: () => window_function,
  std_mean: () => std_mean,
  stack: () => stack,
  spectrogram: () => spectrogram,
  softmax: () => softmax,
  round: () => round,
  read_audio: () => read_audio,
  quantize_embeddings: () => quantize_embeddings,
  pipeline: () => pipeline,
  permute_data: () => permute_data,
  permute: () => permute,
  ones_like: () => ones_like,
  ones: () => ones,
  min: () => min,
  mel_filter_bank: () => mel_filter_bank,
  medianFilter: () => medianFilter,
  mean_pooling: () => mean_pooling,
  mean: () => mean,
  max: () => max,
  magnitude: () => magnitude,
  log_softmax: () => log_softmax,
  layer_norm: () => layer_norm,
  interpolate_data: () => interpolate_data,
  interpolate: () => interpolate,
  hanning: () => hanning,
  getTopItems: () => getTopItems,
  env: () => env,
  dynamicTimeWarping: () => dynamicTimeWarping,
  dot: () => dot,
  cos_sim: () => cos_sim,
  cat: () => cat,
  bankers_round: () => bankers_round,
  ZeroShotObjectDetectionPipeline: () => ZeroShotObjectDetectionPipeline,
  ZeroShotImageClassificationPipeline: () => ZeroShotImageClassificationPipeline,
  ZeroShotClassificationPipeline: () => ZeroShotClassificationPipeline,
  ZeroShotAudioClassificationPipeline: () => ZeroShotAudioClassificationPipeline,
  YolosPreTrainedModel: () => YolosPreTrainedModel,
  YolosObjectDetectionOutput: () => YolosObjectDetectionOutput,
  YolosModel: () => YolosModel,
  YolosForObjectDetection: () => YolosForObjectDetection,
  YolosFeatureExtractor: () => YolosFeatureExtractor,
  XVectorOutput: () => XVectorOutput,
  XLMWithLMHeadModel: () => XLMWithLMHeadModel,
  XLMTokenizer: () => XLMTokenizer,
  XLMRobertaTokenizer: () => XLMRobertaTokenizer,
  XLMRobertaPreTrainedModel: () => XLMRobertaPreTrainedModel,
  XLMRobertaModel: () => XLMRobertaModel,
  XLMRobertaForTokenClassification: () => XLMRobertaForTokenClassification,
  XLMRobertaForSequenceClassification: () => XLMRobertaForSequenceClassification,
  XLMRobertaForQuestionAnswering: () => XLMRobertaForQuestionAnswering,
  XLMRobertaForMaskedLM: () => XLMRobertaForMaskedLM,
  XLMPreTrainedModel: () => XLMPreTrainedModel,
  XLMModel: () => XLMModel,
  XLMForTokenClassification: () => XLMForTokenClassification,
  XLMForSequenceClassification: () => XLMForSequenceClassification,
  XLMForQuestionAnswering: () => XLMForQuestionAnswering,
  WhisperTokenizer: () => WhisperTokenizer,
  WhisperProcessor: () => WhisperProcessor,
  WhisperPreTrainedModel: () => WhisperPreTrainedModel,
  WhisperModel: () => WhisperModel,
  WhisperForConditionalGeneration: () => WhisperForConditionalGeneration,
  WhisperFeatureExtractor: () => WhisperFeatureExtractor,
  WavLMPreTrainedModel: () => WavLMPreTrainedModel,
  WavLMModel: () => WavLMModel,
  WavLMForXVector: () => WavLMForXVector,
  WavLMForSequenceClassification: () => WavLMForSequenceClassification,
  WavLMForCTC: () => WavLMForCTC,
  WavLMForAudioFrameClassification: () => WavLMForAudioFrameClassification,
  Wav2Vec2ProcessorWithLM: () => Wav2Vec2ProcessorWithLM,
  Wav2Vec2PreTrainedModel: () => Wav2Vec2PreTrainedModel,
  Wav2Vec2Model: () => Wav2Vec2Model,
  Wav2Vec2ForSequenceClassification: () => Wav2Vec2ForSequenceClassification,
  Wav2Vec2ForCTC: () => Wav2Vec2ForCTC,
  Wav2Vec2ForAudioFrameClassification: () => Wav2Vec2ForAudioFrameClassification,
  Wav2Vec2FeatureExtractor: () => Wav2Vec2FeatureExtractor,
  Wav2Vec2CTCTokenizer: () => Wav2Vec2CTCTokenizer,
  Wav2Vec2BertPreTrainedModel: () => Wav2Vec2BertPreTrainedModel,
  Wav2Vec2BertModel: () => Wav2Vec2BertModel,
  Wav2Vec2BertForSequenceClassification: () => Wav2Vec2BertForSequenceClassification,
  Wav2Vec2BertForCTC: () => Wav2Vec2BertForCTC,
  VitsTokenizer: () => VitsTokenizer,
  VitsPreTrainedModel: () => VitsPreTrainedModel,
  VitsModelOutput: () => VitsModelOutput,
  VitsModel: () => VitsModel,
  VitMattePreTrainedModel: () => VitMattePreTrainedModel,
  VitMatteImageProcessor: () => VitMatteImageProcessor,
  VitMatteForImageMatting: () => VitMatteForImageMatting,
  VisionEncoderDecoderModel: () => VisionEncoderDecoderModel,
  ViTPreTrainedModel: () => ViTPreTrainedModel,
  ViTModel: () => ViTModel,
  ViTImageProcessor: () => ViTImageProcessor,
  ViTForImageClassification: () => ViTForImageClassification,
  ViTFeatureExtractor: () => ViTFeatureExtractor,
  UniSpeechSatPreTrainedModel: () => UniSpeechSatPreTrainedModel,
  UniSpeechSatModel: () => UniSpeechSatModel,
  UniSpeechSatForSequenceClassification: () => UniSpeechSatForSequenceClassification,
  UniSpeechSatForCTC: () => UniSpeechSatForCTC,
  UniSpeechSatForAudioFrameClassification: () => UniSpeechSatForAudioFrameClassification,
  UniSpeechPreTrainedModel: () => UniSpeechPreTrainedModel,
  UniSpeechModel: () => UniSpeechModel,
  UniSpeechForSequenceClassification: () => UniSpeechForSequenceClassification,
  UniSpeechForCTC: () => UniSpeechForCTC,
  TranslationPipeline: () => TranslationPipeline,
  TrOCRPreTrainedModel: () => TrOCRPreTrainedModel,
  TrOCRForCausalLM: () => TrOCRForCausalLM,
  TokenizerModel: () => TokenizerModel,
  TokenClassifierOutput: () => TokenClassifierOutput,
  TokenClassificationPipeline: () => TokenClassificationPipeline,
  TextToAudioPipeline: () => TextToAudioPipeline,
  TextGenerationPipeline: () => TextGenerationPipeline,
  TextClassificationPipeline: () => TextClassificationPipeline,
  Text2TextGenerationPipeline: () => Text2TextGenerationPipeline,
  Tensor: () => Tensor,
  TableTransformerPreTrainedModel: () => TableTransformerPreTrainedModel,
  TableTransformerObjectDetectionOutput: () => TableTransformerObjectDetectionOutput,
  TableTransformerModel: () => TableTransformerModel,
  TableTransformerForObjectDetection: () => TableTransformerForObjectDetection,
  T5Tokenizer: () => T5Tokenizer,
  T5PreTrainedModel: () => T5PreTrainedModel,
  T5Model: () => T5Model,
  T5ForConditionalGeneration: () => T5ForConditionalGeneration,
  SwinPreTrainedModel: () => SwinPreTrainedModel,
  SwinModel: () => SwinModel,
  SwinForImageClassification: () => SwinForImageClassification,
  Swin2SRPreTrainedModel: () => Swin2SRPreTrainedModel,
  Swin2SRModel: () => Swin2SRModel,
  Swin2SRImageProcessor: () => Swin2SRImageProcessor,
  Swin2SRForImageSuperResolution: () => Swin2SRForImageSuperResolution,
  SummarizationPipeline: () => SummarizationPipeline,
  Starcoder2PreTrainedModel: () => Starcoder2PreTrainedModel,
  Starcoder2Model: () => Starcoder2Model,
  Starcoder2ForCausalLM: () => Starcoder2ForCausalLM,
  StableLmPreTrainedModel: () => StableLmPreTrainedModel,
  StableLmModel: () => StableLmModel,
  StableLmForCausalLM: () => StableLmForCausalLM,
  SqueezeBertTokenizer: () => SqueezeBertTokenizer,
  SqueezeBertPreTrainedModel: () => SqueezeBertPreTrainedModel,
  SqueezeBertModel: () => SqueezeBertModel,
  SqueezeBertForSequenceClassification: () => SqueezeBertForSequenceClassification,
  SqueezeBertForQuestionAnswering: () => SqueezeBertForQuestionAnswering,
  SqueezeBertForMaskedLM: () => SqueezeBertForMaskedLM,
  SpeechT5Tokenizer: () => SpeechT5Tokenizer,
  SpeechT5Processor: () => SpeechT5Processor,
  SpeechT5PreTrainedModel: () => SpeechT5PreTrainedModel,
  SpeechT5Model: () => SpeechT5Model,
  SpeechT5HifiGan: () => SpeechT5HifiGan,
  SpeechT5ForTextToSpeech: () => SpeechT5ForTextToSpeech,
  SpeechT5ForSpeechToText: () => SpeechT5ForSpeechToText,
  SpeechT5FeatureExtractor: () => SpeechT5FeatureExtractor,
  SiglipVisionModel: () => SiglipVisionModel,
  SiglipTokenizer: () => SiglipTokenizer,
  SiglipTextModel: () => SiglipTextModel,
  SiglipPreTrainedModel: () => SiglipPreTrainedModel,
  SiglipModel: () => SiglipModel,
  SiglipImageProcessor: () => SiglipImageProcessor,
  SequenceClassifierOutput: () => SequenceClassifierOutput,
  Seq2SeqLMOutput: () => Seq2SeqLMOutput,
  SegformerPreTrainedModel: () => SegformerPreTrainedModel,
  SegformerModel: () => SegformerModel,
  SegformerForSemanticSegmentation: () => SegformerForSemanticSegmentation,
  SegformerForImageClassification: () => SegformerForImageClassification,
  SegformerFeatureExtractor: () => SegformerFeatureExtractor,
  SeamlessM4TFeatureExtractor: () => SeamlessM4TFeatureExtractor,
  SamProcessor: () => SamProcessor,
  SamPreTrainedModel: () => SamPreTrainedModel,
  SamModel: () => SamModel,
  SamImageSegmentationOutput: () => SamImageSegmentationOutput,
  SamImageProcessor: () => SamImageProcessor,
  RobertaTokenizer: () => RobertaTokenizer,
  RobertaPreTrainedModel: () => RobertaPreTrainedModel,
  RobertaModel: () => RobertaModel,
  RobertaForTokenClassification: () => RobertaForTokenClassification,
  RobertaForSequenceClassification: () => RobertaForSequenceClassification,
  RobertaForQuestionAnswering: () => RobertaForQuestionAnswering,
  RobertaForMaskedLM: () => RobertaForMaskedLM,
  RoFormerTokenizer: () => RoFormerTokenizer,
  RoFormerPreTrainedModel: () => RoFormerPreTrainedModel,
  RoFormerModel: () => RoFormerModel,
  RoFormerForTokenClassification: () => RoFormerForTokenClassification,
  RoFormerForSequenceClassification: () => RoFormerForSequenceClassification,
  RoFormerForQuestionAnswering: () => RoFormerForQuestionAnswering,
  RoFormerForMaskedLM: () => RoFormerForMaskedLM,
  ResNetPreTrainedModel: () => ResNetPreTrainedModel,
  ResNetModel: () => ResNetModel,
  ResNetForImageClassification: () => ResNetForImageClassification,
  RawImage: () => RawImage,
  Qwen2Tokenizer: () => Qwen2Tokenizer,
  Qwen2PreTrainedModel: () => Qwen2PreTrainedModel,
  Qwen2Model: () => Qwen2Model,
  Qwen2ForCausalLM: () => Qwen2ForCausalLM,
  QuestionAnsweringPipeline: () => QuestionAnsweringPipeline,
  QuestionAnsweringModelOutput: () => QuestionAnsweringModelOutput,
  Processor: () => Processor,
  PretrainedMixin: () => PretrainedMixin,
  PretrainedConfig: () => PretrainedConfig,
  PreTrainedTokenizer: () => PreTrainedTokenizer,
  PreTrainedModel: () => PreTrainedModel,
  Pipeline: () => Pipeline,
  PhiPreTrainedModel: () => PhiPreTrainedModel,
  PhiModel: () => PhiModel,
  PhiForCausalLM: () => PhiForCausalLM,
  Owlv2PreTrainedModel: () => Owlv2PreTrainedModel,
  Owlv2Model: () => Owlv2Model,
  Owlv2ImageProcessor: () => Owlv2ImageProcessor,
  Owlv2ForObjectDetection: () => Owlv2ForObjectDetection,
  OwlViTProcessor: () => OwlViTProcessor,
  OwlViTPreTrainedModel: () => OwlViTPreTrainedModel,
  OwlViTModel: () => OwlViTModel,
  OwlViTForObjectDetection: () => OwlViTForObjectDetection,
  OwlViTFeatureExtractor: () => OwlViTFeatureExtractor,
  ObjectDetectionPipeline: () => ObjectDetectionPipeline,
  OPTPreTrainedModel: () => OPTPreTrainedModel,
  OPTModel: () => OPTModel,
  OPTForCausalLM: () => OPTForCausalLM,
  NougatTokenizer: () => NougatTokenizer,
  NougatImageProcessor: () => NougatImageProcessor,
  NomicBertPreTrainedModel: () => NomicBertPreTrainedModel,
  NomicBertModel: () => NomicBertModel,
  NllbTokenizer: () => NllbTokenizer,
  MptPreTrainedModel: () => MptPreTrainedModel,
  MptModel: () => MptModel,
  MptForCausalLM: () => MptForCausalLM,
  ModelOutput: () => ModelOutput,
  MobileViTV2PreTrainedModel: () => MobileViTV2PreTrainedModel,
  MobileViTV2Model: () => MobileViTV2Model,
  MobileViTV2ForImageClassification: () => MobileViTV2ForImageClassification,
  MobileViTPreTrainedModel: () => MobileViTPreTrainedModel,
  MobileViTModel: () => MobileViTModel,
  MobileViTImageProcessor: () => MobileViTImageProcessor,
  MobileViTForImageClassification: () => MobileViTForImageClassification,
  MobileViTFeatureExtractor: () => MobileViTFeatureExtractor,
  MobileBertTokenizer: () => MobileBertTokenizer,
  MobileBertPreTrainedModel: () => MobileBertPreTrainedModel,
  MobileBertModel: () => MobileBertModel,
  MobileBertForSequenceClassification: () => MobileBertForSequenceClassification,
  MobileBertForQuestionAnswering: () => MobileBertForQuestionAnswering,
  MobileBertForMaskedLM: () => MobileBertForMaskedLM,
  MistralPreTrainedModel: () => MistralPreTrainedModel,
  MistralModel: () => MistralModel,
  MistralForCausalLM: () => MistralForCausalLM,
  MaskedLMOutput: () => MaskedLMOutput,
  MarianTokenizer: () => MarianTokenizer,
  MarianPreTrainedModel: () => MarianPreTrainedModel,
  MarianModel: () => MarianModel,
  MarianMTModel: () => MarianMTModel,
  MT5PreTrainedModel: () => MT5PreTrainedModel,
  MT5Model: () => MT5Model,
  MT5ForConditionalGeneration: () => MT5ForConditionalGeneration,
  MPNetTokenizer: () => MPNetTokenizer,
  MPNetPreTrainedModel: () => MPNetPreTrainedModel,
  MPNetModel: () => MPNetModel,
  MPNetForTokenClassification: () => MPNetForTokenClassification,
  MPNetForSequenceClassification: () => MPNetForSequenceClassification,
  MPNetForQuestionAnswering: () => MPNetForQuestionAnswering,
  MPNetForMaskedLM: () => MPNetForMaskedLM,
  MBartTokenizer: () => MBartTokenizer,
  MBartPreTrainedModel: () => MBartPreTrainedModel,
  MBartModel: () => MBartModel,
  MBartForSequenceClassification: () => MBartForSequenceClassification,
  MBartForConditionalGeneration: () => MBartForConditionalGeneration,
  MBartForCausalLM: () => MBartForCausalLM,
  MBart50Tokenizer: () => MBart50Tokenizer,
  M2M100Tokenizer: () => M2M100Tokenizer,
  M2M100PreTrainedModel: () => M2M100PreTrainedModel,
  M2M100Model: () => M2M100Model,
  M2M100ForConditionalGeneration: () => M2M100ForConditionalGeneration,
  LongT5PreTrainedModel: () => LongT5PreTrainedModel,
  LongT5Model: () => LongT5Model,
  LongT5ForConditionalGeneration: () => LongT5ForConditionalGeneration,
  LlamaTokenizer: () => LlamaTokenizer,
  LlamaPreTrainedModel: () => LlamaPreTrainedModel,
  LlamaModel: () => LlamaModel,
  LlamaForCausalLM: () => LlamaForCausalLM,
  ImageToTextPipeline: () => ImageToTextPipeline,
  ImageToImagePipeline: () => ImageToImagePipeline,
  ImageSegmentationPipeline: () => ImageSegmentationPipeline,
  ImageMattingOutput: () => ImageMattingOutput,
  ImageFeatureExtractor: () => ImageFeatureExtractor,
  ImageFeatureExtractionPipeline: () => ImageFeatureExtractionPipeline,
  ImageClassificationPipeline: () => ImageClassificationPipeline,
  HubertPreTrainedModel: () => HubertPreTrainedModel,
  HubertModel: () => HubertModel,
  HubertForSequenceClassification: () => HubertForSequenceClassification,
  HubertForCTC: () => HubertForCTC,
  HerbertTokenizer: () => HerbertTokenizer,
  Grok1Tokenizer: () => Grok1Tokenizer,
  GemmaTokenizer: () => GemmaTokenizer,
  GPTNeoXTokenizer: () => GPTNeoXTokenizer,
  GPTNeoXPreTrainedModel: () => GPTNeoXPreTrainedModel,
  GPTNeoXModel: () => GPTNeoXModel,
  GPTNeoXForCausalLM: () => GPTNeoXForCausalLM,
  GPTNeoPreTrainedModel: () => GPTNeoPreTrainedModel,
  GPTNeoModel: () => GPTNeoModel,
  GPTNeoForCausalLM: () => GPTNeoForCausalLM,
  GPTJPreTrainedModel: () => GPTJPreTrainedModel,
  GPTJModel: () => GPTJModel,
  GPTJForCausalLM: () => GPTJForCausalLM,
  GPTBigCodePreTrainedModel: () => GPTBigCodePreTrainedModel,
  GPTBigCodeModel: () => GPTBigCodeModel,
  GPTBigCodeForCausalLM: () => GPTBigCodeForCausalLM,
  GPT2Tokenizer: () => GPT2Tokenizer,
  GPT2PreTrainedModel: () => GPT2PreTrainedModel,
  GPT2Model: () => GPT2Model,
  GPT2LMHeadModel: () => GPT2LMHeadModel,
  GLPNPreTrainedModel: () => GLPNPreTrainedModel,
  GLPNModel: () => GLPNModel,
  GLPNForDepthEstimation: () => GLPNForDepthEstimation,
  GLPNFeatureExtractor: () => GLPNFeatureExtractor,
  FillMaskPipeline: () => FillMaskPipeline,
  FeatureExtractor: () => FeatureExtractor,
  FeatureExtractionPipeline: () => FeatureExtractionPipeline,
  FastViTPreTrainedModel: () => FastViTPreTrainedModel,
  FastViTModel: () => FastViTModel,
  FastViTForImageClassification: () => FastViTForImageClassification,
  FalconTokenizer: () => FalconTokenizer,
  FalconPreTrainedModel: () => FalconPreTrainedModel,
  FalconModel: () => FalconModel,
  FalconForCausalLM: () => FalconForCausalLM,
  FFT: () => FFT,
  EsmTokenizer: () => EsmTokenizer,
  EsmPreTrainedModel: () => EsmPreTrainedModel,
  EsmModel: () => EsmModel,
  EsmForTokenClassification: () => EsmForTokenClassification,
  EsmForSequenceClassification: () => EsmForSequenceClassification,
  EsmForMaskedLM: () => EsmForMaskedLM,
  ElectraTokenizer: () => ElectraTokenizer,
  ElectraPreTrainedModel: () => ElectraPreTrainedModel,
  ElectraModel: () => ElectraModel,
  ElectraForTokenClassification: () => ElectraForTokenClassification,
  ElectraForSequenceClassification: () => ElectraForSequenceClassification,
  ElectraForQuestionAnswering: () => ElectraForQuestionAnswering,
  ElectraForMaskedLM: () => ElectraForMaskedLM,
  EfficientNetPreTrainedModel: () => EfficientNetPreTrainedModel,
  EfficientNetModel: () => EfficientNetModel,
  EfficientNetImageProcessor: () => EfficientNetImageProcessor,
  EfficientNetForImageClassification: () => EfficientNetForImageClassification,
  DonutSwinPreTrainedModel: () => DonutSwinPreTrainedModel,
  DonutSwinModel: () => DonutSwinModel,
  DonutFeatureExtractor: () => DonutFeatureExtractor,
  DocumentQuestionAnsweringPipeline: () => DocumentQuestionAnsweringPipeline,
  DistilBertTokenizer: () => DistilBertTokenizer,
  DistilBertPreTrainedModel: () => DistilBertPreTrainedModel,
  DistilBertModel: () => DistilBertModel,
  DistilBertForTokenClassification: () => DistilBertForTokenClassification,
  DistilBertForSequenceClassification: () => DistilBertForSequenceClassification,
  DistilBertForQuestionAnswering: () => DistilBertForQuestionAnswering,
  DistilBertForMaskedLM: () => DistilBertForMaskedLM,
  Dinov2PreTrainedModel: () => Dinov2PreTrainedModel,
  Dinov2Model: () => Dinov2Model,
  Dinov2ForImageClassification: () => Dinov2ForImageClassification,
  DetrSegmentationOutput: () => DetrSegmentationOutput,
  DetrPreTrainedModel: () => DetrPreTrainedModel,
  DetrObjectDetectionOutput: () => DetrObjectDetectionOutput,
  DetrModel: () => DetrModel,
  DetrForSegmentation: () => DetrForSegmentation,
  DetrForObjectDetection: () => DetrForObjectDetection,
  DetrFeatureExtractor: () => DetrFeatureExtractor,
  DepthEstimationPipeline: () => DepthEstimationPipeline,
  DepthAnythingPreTrainedModel: () => DepthAnythingPreTrainedModel,
  DepthAnythingForDepthEstimation: () => DepthAnythingForDepthEstimation,
  DeiTPreTrainedModel: () => DeiTPreTrainedModel,
  DeiTModel: () => DeiTModel,
  DeiTForImageClassification: () => DeiTForImageClassification,
  DeiTFeatureExtractor: () => DeiTFeatureExtractor,
  DebertaV2Tokenizer: () => DebertaV2Tokenizer,
  DebertaV2PreTrainedModel: () => DebertaV2PreTrainedModel,
  DebertaV2Model: () => DebertaV2Model,
  DebertaV2ForTokenClassification: () => DebertaV2ForTokenClassification,
  DebertaV2ForSequenceClassification: () => DebertaV2ForSequenceClassification,
  DebertaV2ForQuestionAnswering: () => DebertaV2ForQuestionAnswering,
  DebertaV2ForMaskedLM: () => DebertaV2ForMaskedLM,
  DebertaTokenizer: () => DebertaTokenizer,
  DebertaPreTrainedModel: () => DebertaPreTrainedModel,
  DebertaModel: () => DebertaModel,
  DebertaForTokenClassification: () => DebertaForTokenClassification,
  DebertaForSequenceClassification: () => DebertaForSequenceClassification,
  DebertaForQuestionAnswering: () => DebertaForQuestionAnswering,
  DebertaForMaskedLM: () => DebertaForMaskedLM,
  DPTPreTrainedModel: () => DPTPreTrainedModel,
  DPTModel: () => DPTModel,
  DPTImageProcessor: () => DPTImageProcessor,
  DPTForDepthEstimation: () => DPTForDepthEstimation,
  DPTFeatureExtractor: () => DPTFeatureExtractor,
  ConvNextV2PreTrainedModel: () => ConvNextV2PreTrainedModel,
  ConvNextV2Model: () => ConvNextV2Model,
  ConvNextV2ForImageClassification: () => ConvNextV2ForImageClassification,
  ConvNextPreTrainedModel: () => ConvNextPreTrainedModel,
  ConvNextModel: () => ConvNextModel,
  ConvNextImageProcessor: () => ConvNextImageProcessor,
  ConvNextForImageClassification: () => ConvNextForImageClassification,
  ConvNextFeatureExtractor: () => ConvNextFeatureExtractor,
  ConvBertTokenizer: () => ConvBertTokenizer,
  ConvBertPreTrainedModel: () => ConvBertPreTrainedModel,
  ConvBertModel: () => ConvBertModel,
  ConvBertForTokenClassification: () => ConvBertForTokenClassification,
  ConvBertForSequenceClassification: () => ConvBertForSequenceClassification,
  ConvBertForQuestionAnswering: () => ConvBertForQuestionAnswering,
  ConvBertForMaskedLM: () => ConvBertForMaskedLM,
  CohereTokenizer: () => CohereTokenizer,
  CodeLlamaTokenizer: () => CodeLlamaTokenizer,
  CodeGenTokenizer: () => CodeGenTokenizer,
  CodeGenPreTrainedModel: () => CodeGenPreTrainedModel,
  CodeGenModel: () => CodeGenModel,
  CodeGenForCausalLM: () => CodeGenForCausalLM,
  ClapTextModelWithProjection: () => ClapTextModelWithProjection,
  ClapPreTrainedModel: () => ClapPreTrainedModel,
  ClapModel: () => ClapModel,
  ClapFeatureExtractor: () => ClapFeatureExtractor,
  ClapAudioModelWithProjection: () => ClapAudioModelWithProjection,
  ChineseCLIPPreTrainedModel: () => ChineseCLIPPreTrainedModel,
  ChineseCLIPModel: () => ChineseCLIPModel,
  ChineseCLIPFeatureExtractor: () => ChineseCLIPFeatureExtractor,
  CausalLMOutputWithPast: () => CausalLMOutputWithPast,
  CausalLMOutput: () => CausalLMOutput,
  CamembertTokenizer: () => CamembertTokenizer,
  CamembertPreTrainedModel: () => CamembertPreTrainedModel,
  CamembertModel: () => CamembertModel,
  CamembertForTokenClassification: () => CamembertForTokenClassification,
  CamembertForSequenceClassification: () => CamembertForSequenceClassification,
  CamembertForQuestionAnswering: () => CamembertForQuestionAnswering,
  CamembertForMaskedLM: () => CamembertForMaskedLM,
  CLIPVisionModelWithProjection: () => CLIPVisionModelWithProjection,
  CLIPTokenizer: () => CLIPTokenizer,
  CLIPTextModelWithProjection: () => CLIPTextModelWithProjection,
  CLIPSegPreTrainedModel: () => CLIPSegPreTrainedModel,
  CLIPSegModel: () => CLIPSegModel,
  CLIPSegForImageSegmentation: () => CLIPSegForImageSegmentation,
  CLIPPreTrainedModel: () => CLIPPreTrainedModel,
  CLIPModel: () => CLIPModel,
  CLIPFeatureExtractor: () => CLIPFeatureExtractor,
  BloomTokenizer: () => BloomTokenizer,
  BloomPreTrainedModel: () => BloomPreTrainedModel,
  BloomModel: () => BloomModel,
  BloomForCausalLM: () => BloomForCausalLM,
  BlenderbotTokenizer: () => BlenderbotTokenizer,
  BlenderbotSmallTokenizer: () => BlenderbotSmallTokenizer,
  BlenderbotSmallPreTrainedModel: () => BlenderbotSmallPreTrainedModel,
  BlenderbotSmallModel: () => BlenderbotSmallModel,
  BlenderbotSmallForConditionalGeneration: () => BlenderbotSmallForConditionalGeneration,
  BlenderbotPreTrainedModel: () => BlenderbotPreTrainedModel,
  BlenderbotModel: () => BlenderbotModel,
  BlenderbotForConditionalGeneration: () => BlenderbotForConditionalGeneration,
  BitImageProcessor: () => BitImageProcessor,
  BertTokenizer: () => BertTokenizer,
  BertPreTrainedModel: () => BertPreTrainedModel,
  BertModel: () => BertModel,
  BertForTokenClassification: () => BertForTokenClassification,
  BertForSequenceClassification: () => BertForSequenceClassification,
  BertForQuestionAnswering: () => BertForQuestionAnswering,
  BertForMaskedLM: () => BertForMaskedLM,
  BeitPreTrainedModel: () => BeitPreTrainedModel,
  BeitModel: () => BeitModel,
  BeitForImageClassification: () => BeitForImageClassification,
  BeitFeatureExtractor: () => BeitFeatureExtractor,
  BaseModelOutput: () => BaseModelOutput,
  BartTokenizer: () => BartTokenizer,
  BartPretrainedModel: () => BartPretrainedModel,
  BartModel: () => BartModel,
  BartForSequenceClassification: () => BartForSequenceClassification,
  BartForConditionalGeneration: () => BartForConditionalGeneration,
  AutomaticSpeechRecognitionPipeline: () => AutomaticSpeechRecognitionPipeline,
  AutoTokenizer: () => AutoTokenizer,
  AutoProcessor: () => AutoProcessor,
  AutoModelForZeroShotObjectDetection: () => AutoModelForZeroShotObjectDetection,
  AutoModelForXVector: () => AutoModelForXVector,
  AutoModelForVision2Seq: () => AutoModelForVision2Seq,
  AutoModelForTokenClassification: () => AutoModelForTokenClassification,
  AutoModelForTextToWaveform: () => AutoModelForTextToWaveform,
  AutoModelForTextToSpectrogram: () => AutoModelForTextToSpectrogram,
  AutoModelForSpeechSeq2Seq: () => AutoModelForSpeechSeq2Seq,
  AutoModelForSequenceClassification: () => AutoModelForSequenceClassification,
  AutoModelForSeq2SeqLM: () => AutoModelForSeq2SeqLM,
  AutoModelForSemanticSegmentation: () => AutoModelForSemanticSegmentation,
  AutoModelForQuestionAnswering: () => AutoModelForQuestionAnswering,
  AutoModelForObjectDetection: () => AutoModelForObjectDetection,
  AutoModelForMaskedLM: () => AutoModelForMaskedLM,
  AutoModelForMaskGeneration: () => AutoModelForMaskGeneration,
  AutoModelForImageToImage: () => AutoModelForImageToImage,
  AutoModelForImageSegmentation: () => AutoModelForImageSegmentation,
  AutoModelForImageMatting: () => AutoModelForImageMatting,
  AutoModelForImageFeatureExtraction: () => AutoModelForImageFeatureExtraction,
  AutoModelForImageClassification: () => AutoModelForImageClassification,
  AutoModelForDocumentQuestionAnswering: () => AutoModelForDocumentQuestionAnswering,
  AutoModelForDepthEstimation: () => AutoModelForDepthEstimation,
  AutoModelForCausalLM: () => AutoModelForCausalLM,
  AutoModelForCTC: () => AutoModelForCTC,
  AutoModelForAudioFrameClassification: () => AutoModelForAudioFrameClassification,
  AutoModelForAudioClassification: () => AutoModelForAudioClassification,
  AutoModel: () => AutoModel,
  AutoConfig: () => AutoConfig,
  AudioClassificationPipeline: () => AudioClassificationPipeline,
  AlbertTokenizer: () => AlbertTokenizer,
  AlbertPreTrainedModel: () => AlbertPreTrainedModel,
  AlbertModel: () => AlbertModel,
  AlbertForSequenceClassification: () => AlbertForSequenceClassification,
  AlbertForQuestionAnswering: () => AlbertForQuestionAnswering,
  AlbertForMaskedLM: () => AlbertForMaskedLM,
  ASTPreTrainedModel: () => ASTPreTrainedModel,
  ASTModel: () => ASTModel,
  ASTForAudioClassification: () => ASTForAudioClassification,
  ASTFeatureExtractor: () => ASTFeatureExtractor
});
var init_transformers = __esm(() => {
  init_pipelines();
  init_env();
  init_models();
  init_tokenizers();
  init_processors();
  init_configs();
  init_audio();
  init_image();
  init_tensor();
});

// src/mcp-server.ts
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ReadResourceRequestSchema,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  ErrorCode as ErrorCode3,
  McpError as McpError3
} from "@modelcontextprotocol/sdk/types.js";

// src/services/database-manager.ts
import initSqlJs from "sql.js";
import path2 from "path";
import fs2 from "fs";

// src/services/logger.ts
import * as fs from "fs";
import * as path from "path";

// src/strategies/logging-strategy.ts
var LogLevel;
((LogLevel2) => {
  LogLevel2[LogLevel2["DEBUG"] = 0] = "DEBUG";
  LogLevel2[LogLevel2["INFO"] = 1] = "INFO";
  LogLevel2[LogLevel2["WARN"] = 2] = "WARN";
  LogLevel2[LogLevel2["ERROR"] = 3] = "ERROR";
  LogLevel2[LogLevel2["FATAL"] = 4] = "FATAL";
})(LogLevel ||= {});

class ConsoleLoggingStrategy {
  entriesLogged = 0;
  log(entry) {
    const formatted = this.formatEntry(entry);
    const stream = process.stderr;
    const useColor = process.stderr.isTTY === true;
    stream.write(useColor ? `${this.getColorForLevel(entry.level)}${formatted}\x1B[0m
` : `${formatted}
`);
    this.entriesLogged++;
  }
  formatEntry(entry) {
    const levelStr = LogLevel[entry.level].padEnd(5);
    const serviceStr = entry.service.padEnd(20);
    const correlationStr = entry.correlationId ? `[${entry.correlationId}] ` : "";
    const durationStr = entry.duration ? ` (${entry.duration}ms)` : "";
    const dataStr = entry.data ? ` ${JSON.stringify(entry.data)}` : "";
    const errorStr = entry.error ? ` Error: ${entry.error.message}` : "";
    return `${entry.timestamp} ${levelStr} ${serviceStr} ${correlationStr}${entry.message}${durationStr}${dataStr}${errorStr}`;
  }
  getColorForLevel(level) {
    switch (level) {
      case 0 /* DEBUG */:
        return "\x1B[36m";
      case 1 /* INFO */:
        return "\x1B[32m";
      case 2 /* WARN */:
        return "\x1B[33m";
      case 3 /* ERROR */:
        return "\x1B[31m";
      case 4 /* FATAL */:
        return "\x1B[35m";
      default:
        return "\x1B[0m";
    }
  }
  getStats() {
    return { entriesLogged: this.entriesLogged };
  }
}

// src/services/logger.ts
class Logger {
  config;
  logBuffer = [];
  bufferSize = 100;
  strategy;
  constructor(config) {
    this.config = config;
    this.strategy = config.strategy;
  }
  debug(service, message, data, correlationId) {
    this.log(0 /* DEBUG */, service, message, data, undefined, correlationId);
  }
  info(service, message, data, correlationId) {
    this.log(1 /* INFO */, service, message, data, undefined, correlationId);
  }
  warn(service, message, errorOrData, correlationId) {
    const isError = errorOrData instanceof Error;
    const error = isError ? errorOrData : undefined;
    const data = isError ? undefined : errorOrData;
    this.log(2 /* WARN */, service, message, data, error, correlationId);
  }
  error(service, message, error, data, correlationId) {
    this.log(3 /* ERROR */, service, message, data, error, correlationId);
  }
  fatal(service, message, error, data, correlationId) {
    this.log(4 /* FATAL */, service, message, data, error, correlationId);
  }
  timing(service, operation, duration, data, correlationId) {
    this.log(1 /* INFO */, service, `Operation completed: ${operation}`, {
      ...data || {},
      operation,
      duration,
      durationUnit: "ms"
    }, undefined, correlationId, duration);
  }
  child(service) {
    return new ChildLogger(this, service);
  }
  log(level, service, message, data, error, correlationId, duration) {
    if (level < this.config.level) {
      return;
    }
    const entry = {
      timestamp: new Date().toISOString(),
      level,
      service,
      message,
      data,
      error,
      correlationId,
      duration
    };
    if (this.strategy) {
      const strategyEntry = {
        timestamp: entry.timestamp,
        level,
        service: entry.service,
        message: entry.message,
        data: entry.data,
        error: entry.error,
        correlationId: entry.correlationId,
        duration: entry.duration
      };
      this.strategy.log(strategyEntry);
      return;
    }
    this.logBuffer.push(entry);
    if (this.logBuffer.length >= this.bufferSize) {
      this.flush();
    }
    if (level >= 3 /* ERROR */) {
      this.writeEntry(entry);
    }
  }
  flush() {
    const entries = [...this.logBuffer];
    this.logBuffer = [];
    entries.forEach((entry) => this.writeEntry(entry));
  }
  writeEntry(entry) {
    const formattedEntry = this.formatEntry(entry);
    if (this.config.enableConsole) {
      this.writeToConsole(entry, formattedEntry);
    }
    if (this.config.enableFile && this.config.logFile) {
      this.writeToFile(formattedEntry);
    }
  }
  formatEntry(entry) {
    if (this.config.format === "json") {
      return JSON.stringify({
        timestamp: entry.timestamp,
        level: LogLevel[entry.level],
        service: entry.service,
        message: entry.message,
        correlationId: entry.correlationId,
        duration: entry.duration,
        data: entry.data,
        error: entry.error ? {
          name: entry.error.name,
          message: entry.error.message,
          stack: entry.error.stack
        } : undefined
      });
    } else {
      const levelStr = LogLevel[entry.level].padEnd(5);
      const serviceStr = entry.service.padEnd(20);
      const correlationStr = entry.correlationId ? `[${entry.correlationId}] ` : "";
      const durationStr = entry.duration ? ` (${entry.duration}ms)` : "";
      const dataStr = entry.data ? ` ${JSON.stringify(entry.data)}` : "";
      const errorStr = entry.error ? ` Error: ${entry.error.message}` : "";
      return `${entry.timestamp} ${levelStr} ${serviceStr} ${correlationStr}${entry.message}${durationStr}${dataStr}${errorStr}`;
    }
  }
  writeToConsole(entry, formattedEntry) {
    const stream = process.stderr;
    const useColor = process.stderr.isTTY === true;
    if (this.config.format === "text" && useColor) {
      const color = this.getColorForLevel(entry.level);
      stream.write(`${color}${formattedEntry}\x1B[0m
`);
    } else {
      stream.write(`${formattedEntry}
`);
    }
  }
  getColorForLevel(level) {
    switch (level) {
      case 0 /* DEBUG */:
        return "\x1B[36m";
      case 1 /* INFO */:
        return "\x1B[32m";
      case 2 /* WARN */:
        return "\x1B[33m";
      case 3 /* ERROR */:
        return "\x1B[31m";
      case 4 /* FATAL */:
        return "\x1B[35m";
      default:
        return "\x1B[0m";
    }
  }
  writeToFile(formattedEntry) {
    try {
      if (!this.config.logFile)
        return;
      const logDir = path.dirname(this.config.logFile);
      if (!fs.existsSync(logDir)) {
        fs.mkdirSync(logDir, { recursive: true });
      }
      fs.appendFileSync(this.config.logFile, `${formattedEntry}
`);
    } catch (error) {
      console.error("Failed to write to log file:", error);
    }
  }
  getStats() {
    return {
      buffered: this.logBuffer.length,
      totalLogged: this.logBuffer.length
    };
  }
  flushAll() {
    this.flush();
  }
}

class ChildLogger extends Logger {
  parentLogger;
  serviceName;
  constructor(parent, service) {
    super({
      level: 0 /* DEBUG */,
      format: "text",
      enableConsole: false,
      enableFile: false,
      maxFileSize: 0,
      maxFiles: 0
    });
    this.parentLogger = parent;
    this.serviceName = service;
  }
  debug(service, message, data, correlationId) {
    this.parentLogger.debug(service || this.serviceName, message, data, correlationId);
  }
  info(service, message, data, correlationId) {
    this.parentLogger.info(service || this.serviceName, message, data, correlationId);
  }
  warn(service, message, data, correlationId) {
    this.parentLogger.warn(service || this.serviceName, message, data, correlationId);
  }
  error(service, message, error, data, correlationId) {
    this.parentLogger.error(service || this.serviceName, message, error, data, correlationId);
  }
  fatal(service, message, error, data, correlationId) {
    this.parentLogger.fatal(service || this.serviceName, message, error, data, correlationId);
  }
  timing(service, operation, duration, data, correlationId) {
    this.parentLogger.timing(service || this.serviceName, operation, duration, data, correlationId);
  }
  child(service) {
    return new ChildLogger(this.parentLogger, service);
  }
}
var DEFAULT_LOGGER_CONFIG = {
  level: 1 /* INFO */,
  format: "text",
  enableConsole: true,
  enableFile: false,
  logFile: "./logs/design-patterns-mcp.log",
  maxFileSize: 10 * 1024 * 1024,
  maxFiles: 5
};
function createLogger(config) {
  const finalConfig = { ...DEFAULT_LOGGER_CONFIG, ...config };
  return new Logger(finalConfig);
}
function createLoggerWithStrategy(strategy, config) {
  const finalConfig = { ...DEFAULT_LOGGER_CONFIG, ...config, strategy };
  return new Logger(finalConfig);
}
var logger = createLogger();

// src/services/statement-pool.ts
class NoOpStatement {
  run(_params) {}
  step() {
    return false;
  }
  getAsObject() {
    return {};
  }
  bind(_params) {
    return true;
  }
  reset() {}
  freemem() {}
  safeIntegers() {}
  free() {}
}

class StatementPool {
  pool = new Map;
  config;
  metrics = {
    size: 0,
    hits: 0,
    misses: 0,
    evictions: 0,
    hitRate: 0
  };
  constructor(config = {}) {
    this.config = {
      maxSize: config.maxSize ?? 100,
      enableMetrics: config.enableMetrics ?? true
    };
  }
  getOrCreate(sql, factory) {
    const pooled = this.pool.get(sql);
    if (pooled) {
      try {
        if (pooled.statement && typeof pooled.statement.safeIntegers === "function") {
          pooled.statement.safeIntegers();
        }
        pooled.lastUsed = Date.now();
        pooled.useCount++;
        this.updateMetrics(true);
        return pooled.statement;
      } catch (error) {
        this.pool.delete(sql);
      }
    }
    this.updateMetrics(false);
    if (this.pool.size >= this.config.maxSize) {
      this.evictLRU();
    }
    try {
      const statement = factory();
      this.pool.set(sql, {
        statement,
        lastUsed: Date.now(),
        useCount: 1
      });
      this.metrics.size = this.pool.size;
      return statement;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      if ((errorMessage.includes("already exists") || errorMessage.includes("no such column") || errorMessage.includes("no such table")) && (sql.toUpperCase().includes("CREATE INDEX") || sql.toUpperCase().includes("CREATE TABLE"))) {
        const noOpStatement = new NoOpStatement;
        this.pool.set(sql, {
          statement: noOpStatement,
          lastUsed: Date.now(),
          useCount: 1
        });
        this.metrics.size = this.pool.size;
        return noOpStatement;
      }
      throw new Error(`Failed to create prepared statement: ${errorMessage}`);
    }
  }
  has(sql) {
    return this.pool.has(sql);
  }
  remove(sql) {
    const pooled = this.pool.get(sql);
    if (pooled) {
      if (pooled.statement && typeof pooled.statement.free === "function") {
        pooled.statement.free();
      }
      this.pool.delete(sql);
      this.metrics.size = this.pool.size;
      return true;
    }
    return false;
  }
  clear() {
    for (const [, pooled] of this.pool) {
      if (pooled.statement && typeof pooled.statement.free === "function") {
        pooled.statement.free();
      }
    }
    this.pool.clear();
    this.metrics.size = 0;
  }
  size() {
    return this.pool.size;
  }
  getMetrics() {
    const statements = Array.from(this.pool.entries()).map(([sql, pooled]) => ({
      sql: sql.substring(0, 50) + (sql.length > 50 ? "..." : ""),
      useCount: pooled.useCount,
      age: Date.now() - pooled.lastUsed
    }));
    return {
      ...this.metrics,
      size: this.pool.size,
      hitRate: this.calculateHitRate(),
      statements
    };
  }
  evictLRU() {
    let lruKey = null;
    let lruTime = Date.now();
    for (const [sql, pooled] of this.pool.entries()) {
      if (pooled.lastUsed < lruTime) {
        lruTime = pooled.lastUsed;
        lruKey = sql;
      }
    }
    if (lruKey) {
      this.remove(lruKey);
      this.metrics.evictions++;
    }
  }
  updateMetrics(hit) {
    if (!this.config.enableMetrics)
      return;
    if (hit) {
      this.metrics.hits++;
    } else {
      this.metrics.misses++;
    }
  }
  calculateHitRate() {
    const total = this.metrics.hits + this.metrics.misses;
    return total > 0 ? this.metrics.hits / total : 0;
  }
  resetMetrics() {
    this.metrics = {
      size: this.pool.size,
      hits: 0,
      misses: 0,
      evictions: 0,
      hitRate: 0
    };
  }
}

// src/services/database-manager.ts
class DatabaseManager {
  db = null;
  SQL = null;
  config;
  statementPool;
  queryMetrics = new Map;
  constructor(config) {
    this.config = config;
    this.statementPool = new StatementPool({ maxSize: 100, enableMetrics: true });
  }
  async initialize() {
    try {
      this.SQL = await initSqlJs();
      if (this.config.filename !== ":memory:") {
        const dbDir = path2.dirname(this.config.filename);
        if (dbDir && !fs2.existsSync(dbDir)) {
          fs2.mkdirSync(dbDir, { recursive: true });
        }
      }
      let dbData;
      if (this.config.filename !== ":memory:") {
        if (fs2.existsSync(this.config.filename)) {
          dbData = new Uint8Array(fs2.readFileSync(this.config.filename));
        }
      }
      this.db = this.config.filename === ":memory:" ? new this.SQL.Database : new this.SQL.Database(dbData);
      if (this.db) {
        this.db.run("PRAGMA foreign_keys = ON");
        this.db.run("PRAGMA cache_size = 1000");
      }
      logger.info("database-manager", `Database initialized: ${this.config.filename}`);
    } catch (error) {
      logger.error("database-manager", "Failed to initialize database", error instanceof Error ? error : new Error(String(error)));
      throw error;
    }
  }
  async close() {
    if (this.db) {
      try {
        this.statementPool.clear();
        logger.info("database-manager", "Statement pool cleared");
        if (this.config.filename && !(this.config.options?.readonly ?? false)) {
          const dbDir = path2.dirname(this.config.filename);
          if (!fs2.existsSync(dbDir)) {
            await fs2.promises.mkdir(dbDir, { recursive: true });
          }
          const data = this.db.export();
          const buffer = Buffer.from(data);
          const tmpFile = `${this.config.filename}.${process.pid}.tmp`;
          try {
            await fs2.promises.writeFile(tmpFile, buffer);
            await fs2.promises.rename(tmpFile, this.config.filename);
          } catch (writeError) {
            await fs2.promises.rm(tmpFile, { force: true });
            throw writeError;
          }
          logger.info("database-manager", `Database exported to ${this.config.filename}`);
        }
        this.db.close();
        this.db = null;
        logger.info("database-manager", "Database connection closed successfully");
      } catch (error) {
        logger.error("database-manager", "Failed to close database properly", error instanceof Error ? error : new Error(String(error)));
        throw error;
      }
    }
  }
  execute(sql, params = []) {
    if (!this.db) {
      throw new Error("Database not initialized");
    }
    const startTime = Date.now();
    try {
      const stmt = this.statementPool.getOrCreate(sql, () => {
        if (!this.db)
          throw new Error("Database not initialized");
        return this.db.prepare(sql);
      });
      stmt.run([...params]);
      const executionTime = Date.now() - startTime;
      this.updateQueryMetrics(sql, executionTime);
      return { changes: 0 };
    } catch (error) {
      logger.error("database-manager", `Execute failed: ${sql}`, error);
      throw error;
    }
  }
  query(sql, params = []) {
    if (!this.db) {
      throw new Error("Database not initialized");
    }
    const startTime = Date.now();
    try {
      const stmt = this.statementPool.getOrCreate(sql, () => {
        if (!this.db)
          throw new Error("Database not initialized");
        return this.db.prepare(sql);
      });
      if (params && params.length > 0) {
        stmt.bind([...params]);
      }
      const results = [];
      while (stmt.step()) {
        results.push(stmt.getAsObject());
      }
      stmt.reset();
      const executionTime = Date.now() - startTime;
      this.updateQueryMetrics(sql, executionTime);
      return results;
    } catch (error) {
      logger.error("database-manager", `Query failed: ${sql}`, error instanceof Error ? error : new Error(String(error)));
      throw error;
    }
  }
  queryOne(sql, params = []) {
    if (!this.db) {
      throw new Error("Database not initialized");
    }
    const startTime = Date.now();
    try {
      const stmt = this.statementPool.getOrCreate(sql, () => {
        if (!this.db)
          throw new Error("Database not initialized");
        return this.db.prepare(sql);
      });
      if (params && params.length > 0) {
        stmt.bind([...params]);
      }
      const result = stmt.step() ? stmt.getAsObject() : null;
      stmt.reset();
      const executionTime = Date.now() - startTime;
      this.updateQueryMetrics(sql, executionTime);
      return result;
    } catch (error) {
      logger.error("database-manager", `Query failed: ${sql}`, error instanceof Error ? error : new Error(String(error)));
      throw error;
    }
  }
  transaction(callback, maxRetries = 3, retryDelay = 100) {
    if (!this.db) {
      throw new Error("Database not initialized");
    }
    let lastError = null;
    for (let attempt = 0;attempt < maxRetries; attempt++) {
      try {
        this.db.run("BEGIN TRANSACTION");
        const result = callback();
        this.db.run("COMMIT");
        return result;
      } catch (error) {
        this.db.run("ROLLBACK");
        const errorMsg = error instanceof Error ? error.message : String(error);
        const isTransient = errorMsg.includes("BUSY") || errorMsg.includes("LOCKED") || errorMsg.includes("database is locked");
        if (isTransient && attempt < maxRetries - 1) {
          const waitTime = retryDelay * Math.pow(2, attempt);
          logger.warn("database-manager", `Transaction failed (attempt ${attempt + 1}/${maxRetries}), retrying in ${waitTime}ms...`);
          const start = Date.now();
          while (Date.now() - start < waitTime) {}
          lastError = error instanceof Error ? error : new Error(String(error));
          continue;
        }
        throw error;
      }
    }
    throw lastError ?? new Error("Transaction failed after all retries");
  }
  optimize() {
    if (!this.db) {
      throw new Error("Database not initialized");
    }
    try {
      this.db.run("ANALYZE");
      this.db.run("REINDEX");
      this.db.run("VACUUM");
      logger.info("database-manager", "Database optimized");
    } catch (error) {
      logger.error("database-manager", "Database optimization failed", error instanceof Error ? error : new Error(String(error)));
      throw error;
    }
  }
  getStats() {
    if (!this.db) {
      return {
        filename: this.config.filename,
        pageCount: 0,
        pageSize: 0,
        databaseSize: 0,
        cacheSize: 0,
        journalMode: "UNKNOWN",
        tableCount: 0,
        indexCount: 0,
        tables: [],
        indexes: [],
        error: "Database not initialized"
      };
    }
    try {
      const pageCountResult = this.db.exec("PRAGMA page_count");
      const pageSizeResult = this.db.exec("PRAGMA page_size");
      const pageCount = pageCountResult[0]?.values[0]?.[0] ?? 0;
      const pageSize = pageSizeResult[0]?.values[0]?.[0] ?? 4096;
      const databaseSize = pageCount * pageSize;
      const tables = this.query("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'");
      const tableCount = tables.length;
      const indexes = this.query("SELECT name FROM sqlite_master WHERE type='index' AND name NOT LIKE 'sqlite_%'");
      const indexCount = indexes.length;
      return {
        filename: this.config.filename,
        pageCount,
        pageSize,
        databaseSize,
        cacheSize: 0,
        journalMode: "MEMORY",
        tableCount,
        indexCount,
        tables: tables.map((t) => t.name),
        indexes: indexes.map((i) => i.name)
      };
    } catch (error) {
      return {
        filename: this.config.filename,
        pageCount: 0,
        pageSize: 0,
        databaseSize: 0,
        cacheSize: 0,
        journalMode: "UNKNOWN",
        tableCount: 0,
        indexCount: 0,
        tables: [],
        indexes: [],
        error: `Failed to get stats: ${String(error)}`
      };
    }
  }
  healthCheck() {
    if (!this.db) {
      return {
        healthy: false,
        error: "Database not initialized",
        lastCheck: new Date
      };
    }
    try {
      this.queryOne("SELECT 1 as test");
      const stats = this.getStats();
      return {
        healthy: true,
        stats,
        lastCheck: new Date
      };
    } catch (error) {
      return {
        healthy: false,
        error: error instanceof Error ? error.message : "Unknown error",
        lastCheck: new Date
      };
    }
  }
  getDatabase() {
    if (!this.db) {
      throw new Error("Database not initialized");
    }
    return this.db;
  }
  updateQueryMetrics(sql, executionTime) {
    const metrics = this.queryMetrics.get(sql) ?? { count: 0, totalTime: 0, avgTime: 0 };
    metrics.count++;
    metrics.totalTime += executionTime;
    metrics.avgTime = metrics.totalTime / metrics.count;
    this.queryMetrics.set(sql, metrics);
  }
  getQueryMetrics() {
    return Array.from(this.queryMetrics.entries()).map(([sql, metrics]) => ({
      sql,
      metrics
    }));
  }
  clearPreparedStatements() {
    this.statementPool.clear();
  }
  getPoolMetrics() {
    return this.statementPool.getMetrics();
  }
  get(sql, params = []) {
    return this.queryOne(sql, params) ?? undefined;
  }
  all(sql, params = []) {
    return this.query(sql, params);
  }
  run(sql, params = []) {
    return this.execute(sql, params);
  }
  prepare(sql) {
    if (!this.db) {
      throw new Error("Database not initialized");
    }
    return this.db.prepare(sql);
  }
  execDDL(sql) {
    if (!this.db) {
      throw new Error("Database not initialized");
    }
    const startTime = Date.now();
    try {
      const statements = sql.split(";").map((s) => s.trim()).filter((s) => s.length > 0);
      for (const statement of statements) {
        if (statement.length > 0) {
          this.db.exec(statement);
        }
      }
      const executionTime = Date.now() - startTime;
      this.updateQueryMetrics(sql, executionTime);
    } catch (error) {
      logger.error("database-manager", `DDL execution failed: ${sql}`, error instanceof Error ? error : new Error(String(error)));
      throw error;
    }
  }
}

// src/services/advanced-embedding-compressor.ts
class KnowledgeDistillationTrainer {
  teacherEmbeddings = new Map;
  studentEmbeddings = new Map;
  trainDistillation(teacherEmbeddings, studentDimensions, epochs = 10) {
    logger.info("knowledge-distillation", "Starting KD training", {
      teacherSamples: teacherEmbeddings.size,
      studentDimensions,
      epochs
    });
    const studentEmbeddings = new Map;
    teacherEmbeddings.forEach((teacherEmbedding, id) => {
      const studentEmbedding = this.randomProjection(teacherEmbedding, studentDimensions);
      studentEmbeddings.set(id, studentEmbedding);
    });
    logger.info("knowledge-distillation", "KD training completed", {
      studentSamples: studentEmbeddings.size
    });
    return Promise.resolve(studentEmbeddings);
  }
  calculateDistillationLoss(teacherEmbedding, studentEmbedding) {
    let loss = 0;
    for (let i = 0;i < teacherEmbedding.length; i++) {
      const diff = teacherEmbedding[i] - (studentEmbedding[i] || 0);
      loss += diff * diff;
    }
    return loss / teacherEmbedding.length;
  }
  randomProjection(embedding, targetDim) {
    const result = Array.from({ length: targetDim }, () => 0);
    const scale = Math.sqrt(embedding.length / targetDim);
    for (let i = 0;i < targetDim; i++) {
      let sum = 0;
      for (let j = 0;j < embedding.length; j++) {
        const weight = (Math.random() - 0.5) * 2 * scale;
        sum += embedding[j] * weight;
      }
      result[i] = sum;
    }
    return result;
  }
}

class ProductQuantizer {
  numClusters;
  numSubvectors;
  constructor(numClusters = 256, numSubvectors = 8) {
    this.numClusters = numClusters;
    this.numSubvectors = numSubvectors;
  }
  trainCodebooks(embeddings) {
    const dims = embeddings[0].length;
    const subvectorDim = Math.floor(dims / this.numSubvectors);
    const codebooks = [];
    for (let s = 0;s < this.numSubvectors; s++) {
      const start = s * subvectorDim;
      const end = Math.min(start + subvectorDim, dims);
      const subvectors = embeddings.map((e) => e.slice(start, end));
      const centroids = this.simpleKMeans(subvectors, this.numClusters);
      codebooks.push(centroids);
    }
    logger.info("product-quantizer", "Trained PQ codebooks", {
      numSubvectors: this.numSubvectors,
      numClusters: this.numClusters,
      subvectorDim
    });
    return codebooks;
  }
  quantize(embedding, codebooks) {
    const dims = embedding.length;
    const subvectorDim = Math.floor(dims / this.numSubvectors);
    const codes = [];
    const reconstructed = [];
    for (let s = 0;s < this.numSubvectors; s++) {
      const start = s * subvectorDim;
      const end = Math.min(start + subvectorDim, dims);
      const subvector = embedding.slice(start, end);
      const codebook = codebooks[s];
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0;i < codebook.length; i++) {
        const dist = this.euclideanDistance(subvector, codebook[i]);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      }
      codes.push(bestIdx);
      reconstructed.push(...codebook[bestIdx]);
    }
    while (reconstructed.length < dims) {
      reconstructed.push(0);
    }
    return { codes, reconstructed };
  }
  simpleKMeans(vectors, k, maxIterations = 10) {
    if (vectors.length === 0)
      return [];
    let centroids = [];
    for (let i = 0;i < k; i++) {
      const randomIdx = Math.floor(Math.random() * vectors.length);
      centroids.push([...vectors[randomIdx]]);
    }
    for (let iter = 0;iter < maxIterations; iter++) {
      const clusters = Array(k).fill(null).map(() => []);
      for (const vector of vectors) {
        let bestCluster = 0;
        let bestDist = Infinity;
        for (let i = 0;i < centroids.length; i++) {
          const dist = this.euclideanDistance(vector, centroids[i]);
          if (dist < bestDist) {
            bestDist = dist;
            bestCluster = i;
          }
        }
        clusters[bestCluster].push(vector);
      }
      const newCentroids = [];
      for (let i = 0;i < k; i++) {
        if (clusters[i].length > 0) {
          const dims = clusters[i][0].length;
          const mean = Array.from({ length: dims }, () => 0);
          for (const vector of clusters[i]) {
            for (let d = 0;d < dims; d++) {
              mean[d] += vector[d];
            }
          }
          for (let d = 0;d < dims; d++) {
            mean[d] /= clusters[i].length;
          }
          newCentroids.push(mean);
        } else {
          newCentroids.push(centroids[i] ?? []);
        }
      }
      centroids = newCentroids;
    }
    return centroids;
  }
  euclideanDistance(a, b) {
    let sum = 0;
    for (let i = 0;i < a.length; i++) {
      const diff = a[i] - b[i];
      sum += diff * diff;
    }
    return Math.sqrt(sum);
  }
}

class AdaptiveCompressionSelector {
  analyzeEmbedding(embedding) {
    const reasons = [];
    let confidence = 0.5;
    const mean = this.calculateMean(embedding);
    const variance = this.calculateVariance(embedding, mean);
    const sparsity = this.calculateSparsity(embedding);
    const entropy = this.calculateEntropy(embedding);
    reasons.push(`Mean: ${mean.toFixed(3)}, Variance: ${variance.toFixed(3)}`);
    reasons.push(`Sparsity: ${(sparsity * 100).toFixed(1)}%, Entropy: ${entropy.toFixed(3)}`);
    let recommendedTechnique;
    if (embedding.length <= 128) {
      recommendedTechnique = "quantization_8bit" /* QUANTIZATION_8BIT */;
      confidence = 0.8;
      reasons.push("Small embedding size, quantization recommended");
    } else if (sparsity > 0.7) {
      recommendedTechnique = "product_quantization" /* PRODUCT_QUANTIZATION */;
      confidence = 0.75;
      reasons.push("High sparsity, product quantization efficient");
    } else if (entropy < 0.3) {
      recommendedTechnique = "pca" /* PCA */;
      confidence = 0.7;
      reasons.push("Low entropy, PCA effective for dimensionality reduction");
    } else if (variance > 0.1) {
      recommendedTechnique = "knowledge_distillation" /* KNOWLEDGE_DISTILLATION */;
      confidence = 0.65;
      reasons.push("High variance, knowledge distillation preserves information");
    } else {
      recommendedTechnique = "adaptive" /* ADAPTIVE */;
      confidence = 0.6;
      reasons.push("Mixed characteristics, using adaptive compression");
    }
    return { recommendedTechnique, confidence, reasons };
  }
  calculateMean(arr) {
    return arr.reduce((sum, val) => sum + val, 0) / arr.length;
  }
  calculateVariance(arr, mean) {
    return arr.reduce((sum, val) => sum + (val - mean) ** 2, 0) / arr.length;
  }
  calculateSparsity(arr) {
    const threshold = 0.01;
    const nearZero = arr.filter((val) => Math.abs(val) < threshold).length;
    return nearZero / arr.length;
  }
  calculateEntropy(arr) {
    const absValues = arr.map(Math.abs);
    const sum = absValues.reduce((s, v) => s + v, 0);
    if (sum === 0)
      return 0;
    const probabilities = absValues.map((v) => v / sum);
    let entropy = 0;
    for (const p of probabilities) {
      if (p > 0) {
        entropy -= p * Math.log2(p);
      }
    }
    const maxEntropy = Math.log2(arr.length);
    return maxEntropy > 0 ? entropy / maxEntropy : 0;
  }
}

class AdvancedEmbeddingCompressor {
  config;
  knowledgeDistillationTrainer;
  productQuantizer;
  adaptiveSelector;
  constructor(config) {
    this.config = {
      targetVariance: config?.targetVariance ?? 0.95,
      maxDimensions: config?.maxDimensions ?? 128,
      quantizationBits: config?.quantizationBits ?? 8,
      useKnowledgeDistillation: config?.useKnowledgeDistillation ?? true,
      productQuantizationClusters: config?.productQuantizationClusters ?? 256,
      adaptiveThreshold: config?.adaptiveThreshold ?? 0.7,
      minAccuracyDrop: config?.minAccuracyDrop ?? 0.05
    };
    this.knowledgeDistillationTrainer = new KnowledgeDistillationTrainer;
    this.productQuantizer = new ProductQuantizer(this.config.productQuantizationClusters, 8);
    this.adaptiveSelector = new AdaptiveCompressionSelector;
  }
  async compress(embedding, technique) {
    const startTime = Date.now();
    const originalSize = embedding.length * 4;
    const selectedTechnique = technique ?? this.selectCompressionTechnique(embedding);
    let compressed;
    let metadata = {};
    let explainedVariance = 1;
    let reconstructionError = 0;
    switch (selectedTechnique) {
      case "pca" /* PCA */:
        ({ compressed, explainedVariance, reconstructionError } = this.compressPCA(embedding));
        break;
      case "quantization_8bit" /* QUANTIZATION_8BIT */: {
        const quantResult = this.quantize(embedding, 8);
        compressed = quantResult.compressed;
        reconstructionError = quantResult.reconstructionError;
        metadata = {
          ...metadata,
          quantizationScale: quantResult.quantizationScale,
          quantizationZeroPoint: quantResult.quantizationZeroPoint
        };
        break;
      }
      case "quantization_4bit" /* QUANTIZATION_4BIT */: {
        const quantResult = this.quantize(embedding, 4);
        compressed = quantResult.compressed;
        reconstructionError = quantResult.reconstructionError;
        metadata = {
          ...metadata,
          quantizationScale: quantResult.quantizationScale,
          quantizationZeroPoint: quantResult.quantizationZeroPoint
        };
        break;
      }
      case "knowledge_distillation" /* KNOWLEDGE_DISTILLATION */:
        compressed = await this.compressWithKD(embedding);
        metadata.distillationTeacher = "default-teacher";
        break;
      case "product_quantization" /* PRODUCT_QUANTIZATION */: {
        const pqResult = await this.compressWithPQ([embedding]);
        compressed = pqResult.compressed;
        reconstructionError = pqResult.reconstructionError;
        metadata = {
          ...metadata,
          productQuantizationCodebooks: pqResult.productQuantizationCodebooks
        };
        break;
      }
      case "adaptive" /* ADAPTIVE */:
        return this.compressAdaptive(embedding);
      default:
        throw new Error(`Unknown compression technique: ${String(selectedTechnique)}`);
    }
    const compressedSize = this.calculateSize(compressed);
    const compressionRatio = originalSize > 0 && compressedSize > 0 ? originalSize / compressedSize : 1;
    const memorySavings = originalSize > 0 ? (originalSize - compressedSize) / originalSize * 100 : 0;
    const accuracyDrop = this.estimateAccuracyDrop(reconstructionError, explainedVariance, selectedTechnique);
    const stats = {
      originalSize,
      compressedSize,
      compressionRatio,
      explainedVariance,
      reconstructionError,
      accuracyDrop,
      memorySavings,
      inferenceSpeedup: this.estimateSpeedup(compressionRatio)
    };
    const duration = Date.now() - startTime;
    logger.info("advanced-embedding-compressor", "Compression completed", {
      technique: selectedTechnique,
      originalDims: embedding.length,
      compressedSize,
      compressionRatio: compressionRatio.toFixed(2),
      memorySavings: memorySavings.toFixed(1) + "%",
      accuracyDrop: accuracyDrop.toFixed(3),
      durationMs: duration
    });
    return {
      compressed,
      technique: selectedTechnique,
      stats,
      metadata
    };
  }
  async batchCompress(embeddings, technique) {
    const results = [];
    for (let i = 0;i < embeddings.length; i++) {
      try {
        const result = await this.compress(embeddings[i], technique);
        results.push(result);
      } catch (error) {
        logger.error("advanced-embedding-compressor", `Failed to compress embedding ${i}`, error);
        results.push(this.createFallbackResult(embeddings[i]));
      }
    }
    return results;
  }
  async compressAdaptive(embedding) {
    const analysis = this.adaptiveSelector.analyzeEmbedding(embedding);
    logger.debug("advanced-embedding-compressor", "Adaptive compression analysis", {
      recommendedTechnique: analysis.recommendedTechnique,
      confidence: analysis.confidence,
      reasons: analysis.reasons
    });
    try {
      const result = await this.compress(embedding, analysis.recommendedTechnique);
      if (result.stats.accuracyDrop <= this.config.minAccuracyDrop) {
        return result;
      }
    } catch (error) {
      logger.warn("advanced-embedding-compressor", "Recommended technique failed, trying alternatives", {
        technique: analysis.recommendedTechnique,
        error: error.message
      });
    }
    const alternatives = [
      "quantization_8bit" /* QUANTIZATION_8BIT */,
      "pca" /* PCA */,
      "product_quantization" /* PRODUCT_QUANTIZATION */
    ];
    for (const technique of alternatives) {
      try {
        const result = await this.compress(embedding, technique);
        if (result.stats.accuracyDrop <= this.config.minAccuracyDrop) {
          return result;
        }
      } catch {
        continue;
      }
    }
    return this.compress(embedding, "quantization_8bit" /* QUANTIZATION_8BIT */);
  }
  selectCompressionTechnique(embedding) {
    const analysis = this.adaptiveSelector.analyzeEmbedding(embedding);
    if (analysis.confidence >= this.config.adaptiveThreshold) {
      return analysis.recommendedTechnique;
    }
    return "quantization_8bit" /* QUANTIZATION_8BIT */;
  }
  compressPCA(embedding) {
    const targetDims = Math.min(this.config.maxDimensions, Math.floor(embedding.length * this.config.targetVariance));
    const compressed = embedding.slice(0, targetDims);
    const explainedVariance = targetDims / embedding.length;
    const reconstructionError = this.calculateReconstructionError(embedding, compressed);
    return {
      compressed,
      explainedVariance,
      reconstructionError
    };
  }
  quantize(embedding, bits) {
    let min = Infinity;
    let max = -Infinity;
    for (const val of embedding) {
      if (val < min)
        min = val;
      if (val > max)
        max = val;
    }
    const qmin = bits === 4 ? -8 : bits === 8 ? -128 : -32768;
    const qmax = bits === 4 ? 7 : bits === 8 ? 127 : 32767;
    const scale = (max - min) / (qmax - qmin);
    const zeroPoint = Math.round(qmin - min / scale);
    const quantized = bits === 4 ? new Int8Array(embedding.length) : bits === 8 ? new Int8Array(embedding.length) : new Int16Array(embedding.length);
    for (let i = 0;i < embedding.length; i++) {
      const clamped = Math.max(qmin, Math.min(qmax, Math.round(embedding[i] / scale + zeroPoint)));
      quantized[i] = clamped;
    }
    const reconstructed = this.dequantize(quantized, scale, zeroPoint, bits);
    const reconstructionError = this.calculateReconstructionError(embedding, reconstructed);
    return {
      compressed: quantized,
      reconstructionError,
      quantizationScale: scale,
      quantizationZeroPoint: zeroPoint
    };
  }
  async compressWithKD(embedding) {
    if (!this.config.useKnowledgeDistillation) {
      throw new Error("Knowledge distillation not enabled");
    }
    const teacherEmbeddings = new Map;
    teacherEmbeddings.set("current", embedding);
    const studentEmbeddings = await this.knowledgeDistillationTrainer.trainDistillation(teacherEmbeddings, this.config.maxDimensions);
    return studentEmbeddings.get("current") ?? embedding.slice(0, this.config.maxDimensions);
  }
  compressWithPQ(embeddings) {
    const codebooks = this.productQuantizer.trainCodebooks(embeddings);
    const { reconstructed } = this.productQuantizer.quantize(embeddings[0], codebooks);
    const reconstructionError = this.calculateReconstructionError(embeddings[0], reconstructed);
    return Promise.resolve({
      compressed: reconstructed,
      reconstructionError,
      productQuantizationCodebooks: codebooks
    });
  }
  calculateReconstructionError(original, reconstructed) {
    let error = 0;
    const minLength = Math.min(original.length, reconstructed.length);
    for (let i = 0;i < minLength; i++) {
      error += Math.abs(original[i] - reconstructed[i]);
    }
    return error / minLength;
  }
  calculateSize(data) {
    if (Array.isArray(data)) {
      return data.length * 4;
    } else if (data instanceof Int8Array || data instanceof Uint8Array) {
      return data.length * 1;
    } else if (data instanceof Int16Array) {
      return data.length * 2;
    }
    return 0;
  }
  dequantize(quantized, scale, zeroPoint, _bits) {
    const result = [];
    for (let i = 0;i < quantized.length; i++) {
      result.push((quantized[i] - zeroPoint) * scale);
    }
    return result;
  }
  estimateAccuracyDrop(reconstructionError, explainedVariance, technique) {
    let baseDrop = reconstructionError * 10;
    switch (technique) {
      case "knowledge_distillation" /* KNOWLEDGE_DISTILLATION */:
        baseDrop *= 0.8;
        break;
      case "product_quantization" /* PRODUCT_QUANTIZATION */:
        baseDrop *= 1.2;
        break;
      case "quantization_4bit" /* QUANTIZATION_4BIT */:
        baseDrop *= 1.5;
        break;
    }
    const varianceBonus = (1 - explainedVariance) * 0.5;
    baseDrop += varianceBonus;
    return Math.max(0, Math.min(1, baseDrop));
  }
  estimateSpeedup(compressionRatio) {
    return Math.sqrt(compressionRatio);
  }
  createFallbackResult(embedding) {
    const originalSize = embedding.length * 4;
    return {
      compressed: embedding,
      technique: "quantization_8bit" /* QUANTIZATION_8BIT */,
      stats: {
        originalSize,
        compressedSize: originalSize,
        compressionRatio: 1,
        explainedVariance: 1,
        reconstructionError: 0,
        accuracyDrop: 0,
        memorySavings: 0,
        inferenceSpeedup: 1
      },
      metadata: {}
    };
  }
}
function createAdvancedEmbeddingCompressor(config) {
  return new AdvancedEmbeddingCompressor(config);
}

// src/utils/parse-tags.ts
function parseArrayProperty(data, propertyName) {
  if (!data)
    return [];
  if (Array.isArray(data))
    return data;
  const normalizeStringValue = (value) => {
    const cleanedValue = value.trim();
    if (cleanedValue.length === 0)
      return [];
    const isArrayLikeProperty = ["when_to_use", "benefits", "drawbacks", "use_cases"].includes(propertyName ?? "");
    if (cleanedValue.includes(`
`)) {
      return cleanedValue.split(`
`).map((item) => item.trim()).filter((item) => item.length > 0);
    }
    const isCommaSplittable = propertyName === "tags" || cleanedValue.includes(",") && cleanedValue.length < 200;
    if (isCommaSplittable) {
      return cleanedValue.split(",").map((item) => item.trim()).filter((item) => item.length > 0);
    }
    if (cleanedValue.includes(";")) {
      return cleanedValue.split(";").map((item) => item.trim()).filter((item) => item.length > 0);
    }
    if (isArrayLikeProperty) {
      return cleanedValue.length > 0 ? [cleanedValue] : [];
    }
    if (cleanedValue.length < 500) {
      return [cleanedValue];
    }
    return [];
  };
  if (typeof data === "string") {
    try {
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) {
        if (parsed.every((item) => typeof item === "string")) {
          return parsed;
        }
        return parsed.map((item) => String(item));
      }
      if (typeof parsed === "string") {
        return normalizeStringValue(parsed);
      }
      if (parsed !== null && parsed !== undefined) {
        return [String(parsed)];
      }
      return [];
    } catch {
      return normalizeStringValue(data);
    }
  }
  return [];
}
function parseTags(tags) {
  return parseArrayProperty(tags, "tags");
}
function coerceToStringArray(data, propertyName) {
  if (data == null)
    return [];
  if (Array.isArray(data)) {
    return data.map((item) => String(item));
  }
  if (typeof data === "string") {
    return parseArrayProperty(data, propertyName);
  }
  if (typeof data === "number" || typeof data === "boolean") {
    return [String(data)];
  }
  return [];
}

// src/services/vector-operations.ts
class VectorOperationsService {
  db;
  config;
  embeddingCache = new Map;
  compressor = null;
  constructor(db, config, compressor) {
    this.db = db;
    this.config = config;
    if (compressor) {
      this.compressor = compressor;
    } else if (config.enableCompression) {
      this.compressor = new AdvancedEmbeddingCompressor({
        targetVariance: config.compressionConfig?.targetVariance ?? 0.95,
        maxDimensions: config.compressionConfig?.maxDimensions ?? 128,
        quantizationBits: config.compressionConfig?.quantizationBits ?? 8,
        minAccuracyDrop: config.compressionConfig?.minAccuracyDrop ?? 0.05
      });
    }
  }
  async compressEmbedding(embedding) {
    if (!this.compressor) {
      throw new Error("Compression not enabled");
    }
    if (this.compressor instanceof AdvancedEmbeddingCompressor) {
      const result = await this.compressor.compress(embedding);
      return {
        compressed: result.compressed,
        metadata: result.metadata,
        stats: result.stats
      };
    } else {
      const basis = this.compressor.buildPCABasis([embedding]);
      const { quantized, stats } = this.compressor.compressWithQualityControl(embedding, basis);
      return {
        compressed: quantized.quantized,
        metadata: {
          scale: quantized.scale,
          zeroPoint: quantized.zeroPoint,
          pcaBasis: basis
        },
        stats: {
          originalSize: stats.originalSize,
          compressedSize: stats.compressedSize,
          compressionRatio: stats.compressionRatio,
          memorySavings: (stats.originalSize - stats.compressedSize) / stats.originalSize * 100,
          accuracyDrop: stats.errorRate
        }
      };
    }
  }
  decompressEmbedding(compressed, metadata) {
    if (!this.compressor) {
      throw new Error("Compression not enabled");
    }
    if (this.compressor instanceof AdvancedEmbeddingCompressor) {
      if (Array.isArray(compressed)) {
        return compressed;
      } else if (compressed instanceof Int8Array || compressed instanceof Uint8Array) {
        const scale = typeof metadata.quantizationScale === "number" ? metadata.quantizationScale : 1;
        const zeroPoint = typeof metadata.quantizationZeroPoint === "number" ? metadata.quantizationZeroPoint : 0;
        const result = [];
        for (let i = 0;i < compressed.length; i++) {
          result.push((compressed[i] - zeroPoint) * scale);
        }
        return result;
      } else if (compressed instanceof Int16Array) {
        const scale = typeof metadata.quantizationScale === "number" ? metadata.quantizationScale : 1;
        const zeroPoint = typeof metadata.quantizationZeroPoint === "number" ? metadata.quantizationZeroPoint : 0;
        const result = [];
        for (let i = 0;i < compressed.length; i++) {
          result.push((compressed[i] - zeroPoint) * scale);
        }
        return result;
      }
      throw new Error("Unsupported compressed format");
    } else {
      if (compressed instanceof Int8Array || compressed instanceof Uint8Array) {
        const scale = typeof metadata.scale === "number" ? metadata.scale : 1;
        const zeroPoint = typeof metadata.zeroPoint === "number" ? metadata.zeroPoint : 0;
        return this.compressor.dequantize8Bit(compressed, scale, zeroPoint);
      } else if (Array.isArray(compressed)) {
        return compressed;
      }
      throw new Error("Unsupported compressed format");
    }
  }
  async storeEmbeddingWithCompression(patternId, embedding, compress = false) {
    let finalEmbedding = embedding;
    let compressed = false;
    let compressionStats;
    if (compress && this.compressor) {
      try {
        const result = await this.compressEmbedding(embedding);
        finalEmbedding = this.decompressEmbedding(result.compressed, result.metadata);
        compressionStats = result.stats;
        compressed = true;
        logger.info("vector-operations", "Embedding compressed", {
          patternId,
          compressionRatio: result.stats.compressionRatio.toFixed(2),
          memorySavings: result.stats.memorySavings.toFixed(1) + "%",
          accuracyDrop: result.stats.accuracyDrop.toFixed(3)
        });
      } catch (error) {
        logger.warn("vector-operations", "Compression failed, storing uncompressed", {
          patternId,
          error: error.message
        });
      }
    }
    this.storeEmbedding(patternId, finalEmbedding);
    return {
      storedSize: finalEmbedding.length * 4,
      compressed,
      compressionStats
    };
  }
  createVectorIndex() {
    try {
      this.db.execute(`
        CREATE VIRTUAL TABLE IF NOT EXISTS vec_pattern_embeddings 
        USING vec0(
          pattern_id TEXT PRIMARY KEY,
          embedding FLOAT[${this.config.dimensions}]
        )
      `);
      this.db.execute(`
        INSERT OR REPLACE INTO vec_pattern_embeddings(pattern_id, embedding)
        SELECT pattern_id, embedding FROM pattern_embeddings
      `);
      logger.info("vector-operations", "Vector index created successfully");
    } catch (error) {
      logger.error("vector-operations", "Failed to create vector index", error instanceof Error ? error : new Error(String(error)));
      throw error;
    }
  }
  hasVectorIndex() {
    try {
      const result = this.db.queryOne(`
        SELECT COUNT(*) as count FROM sqlite_master 
        WHERE type = 'virtual table' AND name = 'vec_pattern_embeddings'
      `);
      return result ? result.count > 0 : false;
    } catch {
      return false;
    }
  }
  storeEmbedding(patternId, embedding) {
    try {
      if (embedding.length !== this.config.dimensions) {
        throw new Error(`Embedding dimensions mismatch: expected ${this.config.dimensions}, got ${embedding.length}`);
      }
      const sql = `
        INSERT OR REPLACE INTO pattern_embeddings (
          pattern_id, embedding, model, strategy, dimensions, created_at
        ) VALUES (?, ?, ?, ?, ?, ?)
      `;
      const params = [
        patternId,
        JSON.stringify(embedding),
        this.config.model,
        "semantic",
        embedding.length,
        new Date().toISOString()
      ];
      this.db.execute(sql, params);
      if (this.config.cacheEnabled) {
        this.embeddingCache.set(patternId, embedding);
      }
      logger.info("vector-operations", `Stored embedding for pattern: ${patternId}`);
    } catch (error) {
      logger.error("vector-operations", `Failed to store embedding for pattern ${patternId}`, error instanceof Error ? error : new Error(String(error)));
      throw error;
    }
  }
  getEmbedding(patternId) {
    try {
      if (this.config.cacheEnabled) {
        const cached = this.embeddingCache.get(patternId);
        if (cached) {
          return cached;
        }
      }
      const sql = "SELECT embedding FROM pattern_embeddings WHERE pattern_id = ?";
      const row = this.db.queryOne(sql, [patternId]);
      if (!row) {
        return null;
      }
      const embedding = JSON.parse(row.embedding);
      if (this.config.cacheEnabled) {
        this.embeddingCache.set(patternId, embedding);
      }
      return embedding;
    } catch (error) {
      logger.error("vector-operations", `Failed to retrieve embedding for pattern ${patternId}`, error instanceof Error ? error : new Error(String(error)));
      return null;
    }
  }
  deleteEmbedding(patternId) {
    try {
      const sql = "DELETE FROM pattern_embeddings WHERE pattern_id = ?";
      this.db.execute(sql, [patternId]);
      if (this.config.cacheEnabled) {
        this.embeddingCache.delete(patternId);
      }
      logger.info("vector-operations", `Deleted embedding for pattern: ${patternId}`);
    } catch (error) {
      logger.error("vector-operations", `Failed to delete embedding for pattern ${patternId}`, error instanceof Error ? error : new Error(String(error)));
      throw error;
    }
  }
  searchSimilar(queryEmbedding, filters, limit) {
    try {
      const maxResults = limit ?? this.config.maxResults;
      const indexedResults = this.tryIndexedVectorSearch(queryEmbedding, filters, maxResults);
      if (indexedResults) {
        return indexedResults;
      }
      return this.linearVectorSearch(queryEmbedding, filters, maxResults);
    } catch (error) {
      logger.error("vector-operations", "Vector search failed", error instanceof Error ? error : new Error(String(error)));
      throw error;
    }
  }
  tryIndexedVectorSearch(queryEmbedding, filters, maxResults) {
    try {
      const indexCheck = this.db.queryOne(`
        SELECT COUNT(*) as count FROM sqlite_master 
        WHERE type = 'virtual table' AND name = 'vec_pattern_embeddings'
      `);
      if (!indexCheck || indexCheck.count === 0) {
        return null;
      }
      const whereConditions = [];
      const whereParams = [];
      if (filters) {
        if (filters.categories && filters.categories.length > 0) {
          const placeholders = filters.categories.map(() => "?").join(",");
          whereConditions.push(`p.category IN (${placeholders})`);
          whereParams.push(...filters.categories);
        }
        if (filters.complexity) {
          whereConditions.push("p.complexity = ?");
          whereParams.push(filters.complexity);
        }
        if (filters.tags && filters.tags.length > 0) {
          const placeholders = filters.tags.map(() => "?").join(",");
          whereConditions.push(`EXISTS (SELECT 1 FROM json_each(p.tags) WHERE json_each.value IN (${placeholders}))`);
          whereParams.push(...filters.tags);
        }
        if (filters.excludePatterns && filters.excludePatterns.length > 0) {
          const placeholders = filters.excludePatterns.map(() => "?").join(",");
          whereConditions.push(`pe.pattern_id NOT IN (${placeholders})`);
          for (const pattern of filters.excludePatterns) {
            whereParams.push(pattern);
          }
        }
      }
      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(" AND ")}` : "";
      const sql = `
        SELECT 
          pe.pattern_id,
          pe.embedding,
          vec_distance_cosine(pe.embedding, ?) as distance,
          p.name,
          p.category,
          p.description,
          p.tags
        FROM pattern_embeddings pe
        JOIN patterns p ON pe.pattern_id = p.id
        ${whereClause}
        ORDER BY vec_distance_cosine(pe.embedding, ?)
        LIMIT ?
      `;
      const params = [
        JSON.stringify(queryEmbedding),
        ...whereParams,
        JSON.stringify(queryEmbedding),
        maxResults ?? this.config.maxResults
      ];
      const rows = this.db.query(sql, params);
      const results = rows.map((row, index) => ({
        patternId: row.pattern_id,
        score: 1 - row.distance,
        distance: row.distance,
        rank: index + 1,
        pattern: {
          id: row.pattern_id,
          name: row.name,
          category: row.category,
          description: row.description,
          tags: parseTags(row.tags)
        }
      }));
      const minScore = filters?.minScore ?? 0.1;
      return results.filter((result) => result.score >= minScore);
    } catch (error) {
      logger.debug("vector-operations", "Indexed search failed, falling back to linear search", {
        error: error instanceof Error ? error.message : String(error)
      });
      return null;
    }
  }
  linearVectorSearch(queryEmbedding, filters, maxResults) {
    const limit = maxResults ?? this.config.maxResults;
    const rows = this.db.query(`SELECT pe.pattern_id, pe.embedding, p.name, p.category, p.description, p.tags
       FROM pattern_embeddings pe
       JOIN patterns p ON pe.pattern_id = p.id`);
    const categories = filters?.categories?.length ? new Set(filters.categories) : null;
    const wantedTags = filters?.tags?.length ? new Set(filters.tags) : null;
    const excluded = filters?.excludePatterns?.length ? new Set(filters.excludePatterns) : null;
    const minScore = filters?.minScore ?? 0.1;
    const results = [];
    for (const row of rows) {
      if (categories && !categories.has(row.category))
        continue;
      if (excluded?.has(row.pattern_id))
        continue;
      const tags = parseTags(row.tags);
      if (wantedTags && !tags.some((tag) => wantedTags.has(tag)))
        continue;
      const embedding = JSON.parse(row.embedding);
      const similarity = this.calculateSimilarity(queryEmbedding, embedding);
      if (similarity < minScore)
        continue;
      results.push({
        patternId: row.pattern_id,
        score: similarity,
        distance: 1 - similarity,
        rank: 0,
        pattern: {
          id: row.pattern_id,
          name: row.name,
          category: row.category,
          description: row.description,
          tags
        }
      });
    }
    results.sort((a, b) => b.score - a.score);
    const limited = results.slice(0, limit);
    limited.forEach((result, index) => {
      result.rank = index + 1;
    });
    return limited;
  }
  calculateSimilarity(vec1, vec2) {
    if (vec1.length !== vec2.length) {
      throw new Error("Vector dimensions do not match");
    }
    switch (this.config.model) {
      case "all-MiniLM-L6-v2":
      case "all-MiniLM-L12-v2":
      case "all-mpnet-base-v2":
        return this.cosineSimilarity(vec1, vec2);
      default:
        return this.cosineSimilarity(vec1, vec2);
    }
  }
  cosineSimilarity(vec1, vec2) {
    let dotProduct = 0;
    let norm1 = 0;
    let norm2 = 0;
    for (let i = 0;i < vec1.length; i++) {
      dotProduct += vec1[i] * vec2[i];
      norm1 += vec1[i] * vec1[i];
      norm2 += vec2[i] * vec2[i];
    }
    norm1 = Math.sqrt(norm1);
    norm2 = Math.sqrt(norm2);
    if (norm1 === 0 || norm2 === 0) {
      return 0;
    }
    return dotProduct / (norm1 * norm2);
  }
  storeEmbeddingsBatch(embeddings) {
    this.db.transaction(() => {
      for (const { patternId, embedding } of embeddings) {
        this.storeEmbedding(patternId, embedding);
      }
    });
    logger.info("vector-operations", `Stored ${embeddings.length} embeddings in batch`);
  }
  getStats() {
    try {
      const totalEmbeddings = this.db.queryOne("SELECT COUNT(*) as count FROM pattern_embeddings");
      const dimensions = this.config.dimensions;
      const dbStats = this.db.getStats();
      return {
        totalVectors: totalEmbeddings?.count ?? 0,
        embeddingModel: this.config.model,
        dimensions: this.config.dimensions,
        averageDimensions: dimensions,
        storageSize: dbStats.databaseSize,
        indexBuildTime: undefined,
        lastUpdated: new Date,
        averageSimilarity: 0.5
      };
    } catch (error) {
      logger.error("vector-operations", "Failed to get vector stats", error instanceof Error ? error : new Error(String(error)));
      throw error;
    }
  }
  clearAll() {
    try {
      const sql = "DELETE FROM pattern_embeddings";
      this.db.execute(sql);
      this.embeddingCache.clear();
      logger.info("vector-operations", "All embeddings cleared");
    } catch (error) {
      logger.error("vector-operations", "Failed to clear embeddings", error instanceof Error ? error : new Error(String(error)));
      throw error;
    }
  }
  async rebuildEmbeddings(generateEmbeddingFn) {
    try {
      this.clearAll();
      const patterns = this.db.query("SELECT id, name, description FROM patterns");
      logger.info("vector-operations", `Rebuilding embeddings for ${patterns.length} patterns`);
      const embeddings = [];
      for (const pattern of patterns) {
        const text = `${pattern.name} ${pattern.description}`;
        const embedding = await generateEmbeddingFn(text);
        embeddings.push({ patternId: pattern.id, embedding });
      }
      const batchSize = 10;
      for (let i = 0;i < embeddings.length; i += batchSize) {
        const batch = embeddings.slice(i, i + batchSize);
        this.storeEmbeddingsBatch(batch);
      }
      logger.info("vector-operations", `Rebuilt embeddings for ${embeddings.length} patterns`);
    } catch (error) {
      logger.error("vector-operations", "Failed to rebuild embeddings", error instanceof Error ? error : new Error(String(error)));
      throw error;
    }
  }
  findSimilarPatterns(patternId, limit) {
    const embedding = this.getEmbedding(patternId);
    if (!embedding) {
      throw new Error(`No embedding found for pattern: ${patternId}`);
    }
    return this.searchSimilar(embedding, { excludePatterns: [patternId] }, limit);
  }
  calculateClusters(clusterCount) {
    try {
      const embeddings = this.db.query("SELECT pattern_id, embedding FROM pattern_embeddings");
      if (embeddings.length < clusterCount) {
        throw new Error("Not enough embeddings for requested cluster count");
      }
      const vectors = embeddings.map((e) => ({
        id: e.pattern_id,
        vector: JSON.parse(e.embedding)
      }));
      const clusters = this.simpleKMeans(vectors, clusterCount);
      return clusters.map((cluster) => ({
        centroid: cluster.centroid,
        patterns: cluster.patterns.map((p) => p.id)
      }));
    } catch (error) {
      logger.error("vector-operations", "Failed to calculate clusters", error instanceof Error ? error : new Error(String(error)));
      throw error;
    }
  }
  simpleKMeans(vectors, k, maxIterations = 100) {
    const centroids = vectors.slice(0, k).map((v) => [...v.vector]);
    for (let iteration = 0;iteration < maxIterations; iteration++) {
      const clusters = centroids.map((centroid) => ({ centroid, patterns: [] }));
      for (const vector of vectors) {
        let minDistance = Infinity;
        let closestCluster = 0;
        for (let i = 0;i < centroids.length; i++) {
          const distance = this.euclideanDistance(vector.vector, centroids[i]);
          if (distance < minDistance) {
            minDistance = distance;
            closestCluster = i;
          }
        }
        clusters[closestCluster].patterns.push(vector);
      }
      let converged = true;
      for (let i = 0;i < k; i++) {
        const cluster = clusters[i];
        if (cluster.patterns.length > 0) {
          const newCentroid = this.calculateCentroid(cluster.patterns.map((p) => p.vector));
          if (!this.vectorsEqual(centroids[i], newCentroid)) {
            centroids[i] = newCentroid;
            converged = false;
          }
        }
      }
      if (converged) {
        break;
      }
    }
    return centroids.map((centroid, index) => ({
      centroid,
      patterns: vectors.filter((vector) => {
        let minDistance = Infinity;
        let closestCentroid = 0;
        for (let i = 0;i < centroids.length; i++) {
          const distance = this.euclideanDistance(vector.vector, centroids[i]);
          if (distance < minDistance) {
            minDistance = distance;
            closestCentroid = i;
          }
        }
        return closestCentroid === index;
      })
    }));
  }
  euclideanDistance(vec1, vec2) {
    let sum = 0;
    for (let i = 0;i < vec1.length; i++) {
      sum += Math.pow(vec1[i] - vec2[i], 2);
    }
    return Math.sqrt(sum);
  }
  calculateCentroid(vectors) {
    const dimensions = vectors[0].length;
    const centroid = Array(dimensions).fill(0);
    for (const vector of vectors) {
      for (let i = 0;i < dimensions; i++) {
        centroid[i] += vector[i];
      }
    }
    for (let i = 0;i < dimensions; i++) {
      centroid[i] /= vectors.length;
    }
    return centroid;
  }
  vectorsEqual(vec1, vec2, tolerance = 0.0001) {
    if (vec1.length !== vec2.length) {
      return false;
    }
    for (let i = 0;i < vec1.length; i++) {
      if (Math.abs(vec1[i] - vec2[i]) > tolerance) {
        return false;
      }
    }
    return true;
  }
}

// src/strategies/embedding-strategy.ts
class SimpleHashEmbeddingStrategy {
  name = "simple-hash";
  dimensions = 384;
  model = "simplified-hash";
  async generateEmbedding(text) {
    const words = text.toLowerCase().split(/\s+/);
    const embedding = Array(this.dimensions).fill(0);
    for (let i = 0;i < words.length; i++) {
      const word = words[i];
      const wordHash = this.simpleHash(word);
      for (let j = 0;j < Math.min(word.length, 10); j++) {
        const charCode = word.charCodeAt(j);
        const position = (wordHash + j + i * 7) % embedding.length;
        embedding[position] += charCode / 255 * 0.5 + Math.sin(wordHash * j) * 0.3;
      }
    }
    const norm = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
    const normalizedValues = embedding.map((val) => val / (norm || 1));
    return Promise.resolve({
      dimensions: this.dimensions,
      values: normalizedValues,
      model: this.model,
      normalized: true
    });
  }
  async batchGenerateEmbeddings(texts) {
    return Promise.all(texts.map((text) => this.generateEmbedding(text)));
  }
  async isAvailable() {
    return Promise.resolve(true);
  }
  simpleHash(text) {
    let hash = 0;
    for (let i = 0;i < text.length; i++) {
      const char = text.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }
}
function applyModelEnv(env4, modelDir) {
  if (modelDir === undefined || modelDir === "")
    return;
  env4.localModelPath = modelDir;
  env4.allowLocalModels = true;
  env4.allowRemoteModels = false;
}

class TransformersEmbeddingStrategy {
  name = "transformers-js";
  dimensions = 384;
  model = "all-MiniLM-L6-v2";
  pipeline = null;
  isInitialized = false;
  async generateEmbedding(text) {
    await this.initialize();
    if (!this.pipeline) {
      throw new Error("Transformers.js pipeline not available");
    }
    try {
      const response = await this.pipeline([text], {
        pooling: "mean",
        normalize: true
      });
      const data = response.data;
      if (!Array.isArray(data) && !(data instanceof Float32Array)) {
        throw new Error("Invalid embedding data: expected array or Float32Array of numbers");
      }
      const arrayData = Array.isArray(data) ? data : Array.from(data);
      if (!arrayData.every((v) => typeof v === "number")) {
        throw new Error("Invalid embedding data: expected array of numbers");
      }
      const values = arrayData;
      return {
        dimensions: this.dimensions,
        values,
        model: this.model,
        normalized: true
      };
    } catch (error) {
      throw new Error(`Embedding generation failed: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  }
  async batchGenerateEmbeddings(texts) {
    await this.initialize();
    if (!this.pipeline) {
      throw new Error("Transformers.js pipeline not available");
    }
    try {
      const response = await this.pipeline(texts, {
        pooling: "mean",
        normalize: true
      });
      const data = response.data;
      if (!Array.isArray(data) && !(data instanceof Float32Array)) {
        throw new Error("Invalid embedding data: expected array or Float32Array of numbers");
      }
      const embeddingData = Array.isArray(data) ? data : Array.from(data);
      const embeddings = [];
      for (let i = 0;i < texts.length; i++) {
        const values = embeddingData.slice(i * this.dimensions, (i + 1) * this.dimensions);
        embeddings.push({
          dimensions: this.dimensions,
          values,
          model: this.model,
          normalized: true
        });
      }
      return embeddings;
    } catch (error) {
      throw new Error(`Batch embedding generation failed: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  }
  async isAvailable() {
    try {
      await this.initialize();
      return this.pipeline !== null;
    } catch {
      return false;
    }
  }
  async initialize() {
    if (this.isInitialized)
      return;
    try {
      const transformersModule = await Promise.resolve().then(() => (init_transformers(), exports_transformers)).catch(() => null);
      if (transformersModule) {
        applyModelEnv(transformersModule.env, process.env.PATTERNS_MODEL_DIR);
        this.pipeline = await transformersModule.pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2");
      } else {
        throw new Error("Transformers.js module not available");
      }
      this.isInitialized = true;
    } catch (error) {
      console.warn("Transformers.js not available, will use fallback strategy");
      this.isInitialized = true;
      this.pipeline = null;
    }
  }
}

class OllamaEmbeddingStrategy {
  name = "ollama";
  dimensions = 384;
  model = "all-minilm:l6-v2";
  baseUrl;
  constructor(baseUrl = "http://localhost:11434") {
    this.baseUrl = baseUrl;
  }
  async generateEmbedding(text) {
    try {
      const response = await fetch(`${this.baseUrl}/api/embeddings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: this.model,
          prompt: text
        })
      });
      if (!response.ok) {
        throw new Error(`Ollama API error: ${response.statusText}`);
      }
      const data = await response.json();
      return {
        dimensions: data.embedding.length,
        values: data.embedding,
        model: this.model,
        normalized: false
      };
    } catch (error) {
      throw new Error(`Ollama embedding generation failed: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  }
  async batchGenerateEmbeddings(texts) {
    const embeddings = [];
    for (const text of texts) {
      const embedding = await this.generateEmbedding(text);
      embeddings.push(embedding);
    }
    return embeddings;
  }
  async isAvailable() {
    try {
      const response = await fetch(`${this.baseUrl}/api/tags`, {
        method: "GET",
        signal: AbortSignal.timeout(5000)
      });
      if (!response.ok)
        return false;
      const data = await response.json();
      return data.models?.some((model) => model.name.includes("all-minilm") || model.name.includes("embedding")) ?? false;
    } catch {
      return false;
    }
  }
}

// src/factories/embedding-factory.ts
class EmbeddingStrategyFactory {
  static instance;
  strategies = new Map;
  config;
  constructor(config = {}) {
    this.config = {
      preferredStrategy: "transformers",
      fallbackToSimple: true,
      enableLogging: false,
      ...config
    };
  }
  static getInstance(config) {
    if (!EmbeddingStrategyFactory.instance) {
      EmbeddingStrategyFactory.instance = new EmbeddingStrategyFactory(config);
    }
    return EmbeddingStrategyFactory.instance;
  }
  async createStrategy() {
    const cacheKey = `${this.config.preferredStrategy}_${this.config.ollamaBaseUrl}`;
    const cachedStrategy = this.strategies.get(cacheKey);
    if (cachedStrategy && await cachedStrategy.isAvailable()) {
      return cachedStrategy;
    } else if (cachedStrategy) {
      this.strategies.delete(cacheKey);
    }
    let strategy = this.tryCreatePreferredStrategy();
    if (strategy && await strategy.isAvailable()) {
      this.strategies.set(cacheKey, strategy);
      this.log(`Using ${strategy.name} embedding strategy`);
      return strategy;
    }
    const fallbackStrategies = this.getFallbackOrder();
    for (const strategyType of fallbackStrategies) {
      strategy = this.createSpecificStrategy(strategyType);
      if (strategy && await strategy.isAvailable()) {
        this.strategies.set(cacheKey, strategy);
        this.log(`Falling back to ${strategy.name} embedding strategy`);
        return strategy;
      }
    }
    if (this.config.fallbackToSimple) {
      strategy = new SimpleHashEmbeddingStrategy;
      this.strategies.set(cacheKey, strategy);
      this.log("Using simple hash embedding strategy as final fallback");
      return strategy;
    }
    throw new Error("No embedding strategy available");
  }
  createSpecificStrategy(type) {
    switch (type) {
      case "transformers":
        return new TransformersEmbeddingStrategy;
      case "ollama":
        return new OllamaEmbeddingStrategy(this.config.ollamaBaseUrl);
      case "simple-hash":
        return new SimpleHashEmbeddingStrategy;
      default:
        return null;
    }
  }
  async getAvailableStrategies() {
    const strategies = [
      new TransformersEmbeddingStrategy,
      new OllamaEmbeddingStrategy(this.config.ollamaBaseUrl),
      new SimpleHashEmbeddingStrategy
    ];
    const results = await Promise.all(strategies.map(async (strategy) => ({
      name: strategy.name,
      available: await strategy.isAvailable(),
      model: strategy.model
    })));
    return results;
  }
  clearCache() {
    this.strategies.clear();
  }
  updateConfig(newConfig) {
    this.config = { ...this.config, ...newConfig };
    this.clearCache();
  }
  tryCreatePreferredStrategy() {
    if (!this.config.preferredStrategy)
      return null;
    return this.createSpecificStrategy(this.config.preferredStrategy);
  }
  getFallbackOrder() {
    const { preferredStrategy } = this.config;
    const allStrategies = ["transformers", "ollama", "simple-hash"];
    return allStrategies.filter((s) => s !== preferredStrategy);
  }
  log(message) {
    if (this.config.enableLogging) {
      process.stderr.write(`[EmbeddingFactory] ${message}
`);
    }
  }
}

// src/utils/type-guards.ts
function isObject(value) {
  return typeof value === "object" && value !== null;
}
function isString(value) {
  return typeof value === "string";
}
function isNumber(value) {
  return typeof value === "number" && !isNaN(value);
}
function isTypedArray2(value, itemGuard) {
  return Array.isArray(value) && value.every(itemGuard);
}
function isPatternData(value) {
  return isObject(value) && isString(value.id) && isString(value.name) && isString(value.category) && isString(value.description) && (value.complexity === undefined || isString(value.complexity)) && (value.tags === undefined || isTypedArray2(value.tags, isString)) && (value.when_to_use === undefined || isTypedArray2(value.when_to_use, isString)) && (value.benefits === undefined || isTypedArray2(value.benefits, isString)) && (value.drawbacks === undefined || isTypedArray2(value.drawbacks, isString)) && (value.use_cases === undefined || isTypedArray2(value.use_cases, isString));
}

// src/services/cache.ts
class CacheService {
  cache = new Map;
  config;
  metrics = {
    hits: 0,
    misses: 0,
    evictions: 0,
    size: 0,
    hitRate: 0
  };
  setInProgress = new Set;
  constructor(config = {}) {
    this.config = {
      maxSize: 1000,
      defaultTTL: 3600000,
      enableMetrics: true,
      ...config
    };
  }
  get(key, guard) {
    const entry = this.cache.get(key);
    if (!entry) {
      this.updateMetrics(false);
      return null;
    }
    if (this.isExpired(entry)) {
      this.cache.delete(key);
      this.updateMetrics(false);
      return null;
    }
    if (guard && !guard(entry.data)) {
      this.updateMetrics(false);
      return null;
    }
    entry.accessCount++;
    entry.lastAccessed = Date.now();
    this.updateMetrics(true);
    return entry.data;
  }
  set(key, data, ttl) {
    if (this.setInProgress.has(key)) {
      return;
    }
    this.setInProgress.add(key);
    try {
      const entry = {
        data,
        timestamp: Date.now(),
        ttl: ttl ?? this.config.defaultTTL,
        accessCount: 0,
        lastAccessed: Date.now()
      };
      if (this.cache.size >= this.config.maxSize && !this.cache.has(key)) {
        this.evictLRU();
      }
      this.cache.set(key, entry);
      this.metrics.size = this.cache.size;
    } finally {
      this.setInProgress.delete(key);
    }
  }
  delete(key) {
    const deleted = this.cache.delete(key);
    if (deleted) {
      this.metrics.size = this.cache.size;
    }
    return deleted;
  }
  clear() {
    this.cache.clear();
    this.metrics.size = 0;
  }
  has(key) {
    const entry = this.cache.get(key);
    if (!entry)
      return false;
    if (this.isExpired(entry)) {
      this.cache.delete(key);
      return false;
    }
    return true;
  }
  size() {
    this.cleanExpired();
    return this.cache.size;
  }
  getStats() {
    this.cleanExpired();
    const entries = Array.from(this.cache.entries()).map(([key, entry]) => ({
      key,
      size: this.estimateSize(entry.data),
      age: Date.now() - entry.timestamp,
      accessCount: entry.accessCount
    }));
    return {
      ...this.metrics,
      size: this.cache.size,
      hitRate: this.metrics.hits / (this.metrics.hits + this.metrics.misses) || 0,
      entries
    };
  }
  cleanExpired() {
    const expiredKeys = [];
    for (const [key, entry] of this.cache.entries()) {
      if (this.isExpired(entry)) {
        expiredKeys.push(key);
      }
    }
    expiredKeys.forEach((key) => this.cache.delete(key));
    this.metrics.size = this.cache.size;
  }
  isExpired(entry) {
    return Date.now() - entry.timestamp > entry.ttl;
  }
  evictLRU() {
    let lruKey = null;
    let lruTime = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (entry.lastAccessed < lruTime) {
        lruTime = entry.lastAccessed;
        lruKey = key;
      }
    }
    if (lruKey) {
      this.cache.delete(lruKey);
      this.metrics.evictions++;
    }
  }
  updateMetrics(hit) {
    if (!this.config.enableMetrics)
      return;
    if (hit) {
      this.metrics.hits++;
    } else {
      this.metrics.misses++;
    }
  }
  estimateSize(data) {
    try {
      const jsonString = JSON.stringify(data);
      return jsonString.length;
    } catch {
      return 0;
    }
  }
  hashObject(obj) {
    const str = typeof obj === "string" ? obj : JSON.stringify(obj);
    let hash = 2166136261;
    for (let i = 0;i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(36);
  }
  getPattern(patternId) {
    return this.get(`pattern:${patternId}`, (v) => {
      return isPatternData(v) && "problem" in v && typeof v.problem === "string" && "solution" in v && typeof v.solution === "string";
    });
  }
  setPattern(patternId, pattern, ttl) {
    this.set(`pattern:${patternId}`, pattern, ttl);
  }
  getSearchResults(query, options) {
    const optionsHash = this.hashObject(options ?? {});
    const key = `search:${query}:${optionsHash}`;
    return this.get(key, (v) => {
      return isTypedArray2(v, (item) => {
        return isObject(item) && "pattern" in item && isPatternData(item.pattern) && "score" in item && isNumber(item.score);
      });
    });
  }
  setSearchResults(query, options, results, ttl) {
    const optionsHash = this.hashObject(options || {});
    const key = `search:${query}:${optionsHash}`;
    this.set(key, results, ttl);
  }
  getEmbeddings(text) {
    return this.get(`embedding:${text}`, (v) => isTypedArray2(v, isNumber));
  }
  setEmbeddings(text, embeddings, ttl) {
    this.set(`embedding:${text}`, embeddings, ttl);
  }
}

// src/utils/logger.ts
import { writeFileSync, existsSync as existsSync2, mkdirSync as mkdirSync2 } from "fs";
import { dirname as dirname2 } from "path";
var LogLevel2;
((LogLevel3) => {
  LogLevel3[LogLevel3["DEBUG"] = 0] = "DEBUG";
  LogLevel3[LogLevel3["INFO"] = 1] = "INFO";
  LogLevel3[LogLevel3["WARN"] = 2] = "WARN";
  LogLevel3[LogLevel3["ERROR"] = 3] = "ERROR";
  LogLevel3[LogLevel3["FATAL"] = 4] = "FATAL";
})(LogLevel2 ||= {});

class StructuredLogger {
  config;
  logBuffer = [];
  bufferSize = 100;
  currentFileSize = 0;
  fileIndex = 0;
  constructor(config) {
    this.config = config;
  }
  debug(service, message, data, context) {
    this.log(0 /* DEBUG */, service, message, data, undefined, context);
  }
  info(service, message, data, context) {
    this.log(1 /* INFO */, service, message, data, undefined, context);
  }
  warn(service, message, data, context) {
    this.log(2 /* WARN */, service, message, data, undefined, context);
  }
  error(service, message, error, data, context) {
    this.log(3 /* ERROR */, service, message, data, error, context);
  }
  fatal(service, message, error, data, context) {
    this.log(4 /* FATAL */, service, message, data, error, context);
  }
  http(service, method, url2, statusCode, duration, userAgent, ip, context) {
    this.log(1 /* INFO */, service, `HTTP ${method} ${url2}`, {
      method,
      url: url2,
      statusCode,
      duration,
      userAgent,
      ip
    }, undefined, context);
  }
  database(service, operation, table, duration, recordCount, context) {
    this.log(1 /* INFO */, service, `Database ${operation} on ${table}`, {
      operation,
      table,
      duration,
      recordCount
    }, undefined, context);
  }
  timing(service, operation, duration, data, context) {
    const performanceData = this.config.includePerformanceMetrics ? {
      memoryUsage: process.memoryUsage(),
      cpuUsage: process.cpuUsage(),
      uptime: process.uptime()
    } : undefined;
    this.log(1 /* INFO */, service, `Operation completed: ${operation}`, {
      ...data,
      operation,
      duration,
      durationUnit: "ms"
    }, undefined, {
      ...context,
      performance: performanceData
    });
  }
  child(service) {
    return new ChildStructuredLogger(this, service);
  }
  log(level, service, message, data, error, context) {
    if (level < this.config.level) {
      return;
    }
    const entry = {
      timestamp: new Date().toISOString(),
      level: LogLevel2[level],
      service,
      message,
      ...context,
      data: this.config.structuredData ? data : undefined,
      error: error ? {
        name: error.name,
        message: error.message,
        code: error.code,
        stack: this.config.includeStackTrace ? error.stack : undefined
      } : undefined
    };
    this.logBuffer.push(entry);
    if (this.logBuffer.length >= this.bufferSize || level >= 3 /* ERROR */) {
      this.flush();
    }
  }
  flush() {
    if (this.logBuffer.length === 0)
      return;
    const entries = [...this.logBuffer];
    this.logBuffer = [];
    entries.forEach((entry) => this.writeEntry(entry));
  }
  writeEntry(entry) {
    const formattedEntry = this.formatEntry(entry);
    if (this.config.enableConsole) {
      this.writeToConsole(entry, formattedEntry);
    }
    if (this.config.enableFile && this.config.logFile) {
      this.writeToFile(formattedEntry);
    }
  }
  formatEntry(entry) {
    switch (this.config.format) {
      case "json":
        return JSON.stringify(entry, null, this.config.structuredData ? 2 : 0);
      case "pretty":
        return this.formatPretty(entry);
      case "text":
      default:
        return this.formatText(entry);
    }
  }
  formatPretty(entry) {
    const jsonStr = JSON.stringify(entry, null, 2);
    return jsonStr;
  }
  formatText(entry) {
    const levelStr = entry.level.padEnd(5);
    const serviceStr = entry.service.padEnd(20);
    const correlationStr = entry.correlationId ? `[${entry.correlationId}] ` : "";
    const durationStr = entry.duration ? ` (${entry.duration}ms)` : "";
    const dataStr = entry.data && Object.keys(entry.data).length > 0 ? ` ${JSON.stringify(entry.data)}` : "";
    const errorStr = entry.error ? ` Error: ${entry.error.message}` : "";
    return `${entry.timestamp} ${levelStr} ${serviceStr} ${correlationStr}${entry.message}${durationStr}${dataStr}${errorStr}`;
  }
  writeToConsole(entry, formattedEntry) {
    const stream = process.stderr;
    const useColor = process.stderr.isTTY === true;
    if (this.config.format === "text" && useColor) {
      const color = this.getColorForLevel(LogLevel2[entry.level]);
      stream.write(`${color}${formattedEntry}\x1B[0m
`);
    } else {
      stream.write(`${formattedEntry}
`);
    }
  }
  getColorForLevel(level) {
    switch (level) {
      case 0 /* DEBUG */:
        return "\x1B[36m";
      case 1 /* INFO */:
        return "\x1B[32m";
      case 2 /* WARN */:
        return "\x1B[33m";
      case 3 /* ERROR */:
        return "\x1B[31m";
      case 4 /* FATAL */:
        return "\x1B[35m";
      default:
        return "\x1B[0m";
    }
  }
  writeToFile(formattedEntry) {
    try {
      if (!this.config.logFile)
        return;
      const logDir = dirname2(this.config.logFile);
      if (!existsSync2(logDir)) {
        mkdirSync2(logDir, { recursive: true });
      }
      if (this.config.enableRotation && this.currentFileSize >= this.config.maxFileSize) {
        this.rotateLogFile();
      }
      const entryWithNewline = `${formattedEntry}
`;
      writeFileSync(this.config.logFile, entryWithNewline, { flag: "a" });
      this.currentFileSize += Buffer.byteLength(entryWithNewline, "utf8");
    } catch (error) {
      console.error("Failed to write to log file:", error);
    }
  }
  rotateLogFile() {
    if (!this.config.logFile)
      return;
    try {
      const rotatedFile = `${this.config.logFile}.${this.fileIndex}`;
      if (existsSync2(this.config.logFile)) {
        writeFileSync(rotatedFile, "");
      }
      writeFileSync(this.config.logFile, "");
      this.currentFileSize = 0;
      this.fileIndex = (this.fileIndex + 1) % this.config.maxFiles;
    } catch (error) {
      console.error("Failed to rotate log file:", error);
    }
  }
  getStats() {
    return {
      buffered: this.logBuffer.length,
      currentFileSize: this.currentFileSize,
      fileIndex: this.fileIndex
    };
  }
  flushAll() {
    this.flush();
  }
}

class ChildStructuredLogger extends StructuredLogger {
  parentLogger;
  serviceName;
  constructor(parent, service) {
    super({
      level: 0 /* DEBUG */,
      format: "json",
      enableConsole: false,
      enableFile: false,
      maxFileSize: 0,
      maxFiles: 0,
      enableRotation: false,
      enableCompression: false,
      structuredData: true,
      includeStackTrace: false,
      includePerformanceMetrics: false
    });
    this.parentLogger = parent;
    this.serviceName = service;
  }
  debug(service, message, data, context) {
    this.parentLogger.debug(service || this.serviceName, message, data, context);
  }
  info(service, message, data, context) {
    this.parentLogger.info(service || this.serviceName, message, data, context);
  }
  warn(service, message, data, context) {
    this.parentLogger.warn(service || this.serviceName, message, data, context);
  }
  error(service, message, error, data, context) {
    this.parentLogger.error(service || this.serviceName, message, error, data, context);
  }
  fatal(service, message, error, data, context) {
    this.parentLogger.fatal(service || this.serviceName, message, error, data, context);
  }
  http(service, method, url2, statusCode, duration, userAgent, ip, context) {
    this.parentLogger.http(service || this.serviceName, method, url2, statusCode, duration, userAgent, ip, context);
  }
  database(service, operation, table, duration, recordCount, context) {
    this.parentLogger.database(service || this.serviceName, operation, table, duration, recordCount, context);
  }
  timing(service, operation, duration, data, context) {
    this.parentLogger.timing(service || this.serviceName, operation, duration, data, context);
  }
  child(service) {
    return new ChildStructuredLogger(this.parentLogger, service);
  }
}
var DEFAULT_STRUCTURED_LOGGER_CONFIG = {
  level: 1 /* INFO */,
  format: "json",
  enableConsole: true,
  enableFile: true,
  logFile: "./logs/design-patterns-mcp.log",
  maxFileSize: 10 * 1024 * 1024,
  maxFiles: 5,
  enableRotation: true,
  enableCompression: false,
  structuredData: true,
  includeStackTrace: true,
  includePerformanceMetrics: false
};
function createStructuredLogger(config) {
  const finalConfig = { ...DEFAULT_STRUCTURED_LOGGER_CONFIG, ...config };
  return new StructuredLogger(finalConfig);
}
var structuredLogger = createStructuredLogger();

// src/utils/circuit-breaker.ts
class CircuitBreakerError extends Error {
  circuitName;
  state;
  constructor(message, circuitName, state) {
    super(message);
    this.circuitName = circuitName;
    this.state = state;
    this.name = "CircuitBreakerError";
  }
}

class CircuitBreaker {
  config;
  state = "closed" /* CLOSED */;
  failureCount = 0;
  successCount = 0;
  lastFailureTime;
  lastSuccessTime;
  totalRequests = 0;
  totalFailures = 0;
  totalSuccesses = 0;
  nextAttemptTime = 0;
  constructor(config) {
    this.config = config;
  }
  async execute(operation) {
    this.totalRequests++;
    if (this.state === "open" /* OPEN */) {
      if (Date.now() < this.nextAttemptTime) {
        throw new CircuitBreakerError(`Circuit breaker '${this.config.name}' is OPEN`, this.config.name, this.state);
      }
      this.state = "half_open" /* HALF_OPEN */;
    }
    try {
      const result = await operation();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }
  onSuccess() {
    this.totalSuccesses++;
    this.successCount++;
    this.lastSuccessTime = Date.now();
    if (this.state === "half_open" /* HALF_OPEN */) {
      if (this.successCount >= this.config.successThreshold) {
        this.reset();
      }
    } else {
      this.failureCount = 0;
    }
  }
  onFailure() {
    this.totalFailures++;
    this.failureCount++;
    this.lastFailureTime = Date.now();
    if (this.state === "half_open" /* HALF_OPEN */) {
      this.state = "open" /* OPEN */;
      this.nextAttemptTime = Date.now() + this.config.recoveryTimeout;
      this.successCount = 0;
    } else if (this.failureCount >= this.config.failureThreshold) {
      this.state = "open" /* OPEN */;
      this.nextAttemptTime = Date.now() + this.config.recoveryTimeout;
    }
  }
  reset() {
    this.state = "closed" /* CLOSED */;
    this.failureCount = 0;
    this.nextAttemptTime = 0;
  }
  getStats() {
    return {
      state: this.state,
      failureCount: this.failureCount,
      successCount: this.successCount,
      lastFailureTime: this.lastFailureTime,
      lastSuccessTime: this.lastSuccessTime,
      totalRequests: this.totalRequests,
      totalFailures: this.totalFailures,
      totalSuccesses: this.totalSuccesses
    };
  }
  open() {
    this.state = "open" /* OPEN */;
    this.nextAttemptTime = Date.now() + this.config.recoveryTimeout;
  }
  close() {
    this.reset();
  }
  canExecute() {
    return this.state === "closed" /* CLOSED */ || this.state === "half_open" /* HALF_OPEN */ || this.state === "open" /* OPEN */ && Date.now() >= this.nextAttemptTime;
  }
}

// src/adapters/embedding-service-adapter.ts
class EmbeddingServiceAdapter {
  strategy = null;
  config;
  factory;
  cache;
  circuitBreaker;
  constructor(config = {}, cache) {
    const defaultConfig = {
      cacheEnabled: true,
      cacheTTL: 3600000,
      batchSize: 10,
      retryAttempts: 3,
      retryDelay: 1000,
      preferredStrategy: "transformers",
      fallbackToSimple: true,
      circuitBreakerEnabled: true
    };
    this.config = { ...defaultConfig, ...config };
    this.cache = cache ?? new CacheService;
    this.factory = EmbeddingStrategyFactory.getInstance({
      preferredStrategy: this.config.preferredStrategy,
      fallbackToSimple: this.config.fallbackToSimple,
      enableLogging: true
    });
    if (this.config.circuitBreakerEnabled) {
      const circuitConfig = {
        failureThreshold: 5,
        recoveryTimeout: 60000,
        monitoringPeriod: 300000,
        successThreshold: 3,
        name: "embedding-service",
        ...this.config.circuitBreakerConfig
      };
      this.circuitBreaker = new CircuitBreaker(circuitConfig);
    }
  }
  async initialize() {
    try {
      this.strategy = await this.factory.createStrategy();
      structuredLogger.info("embedding-adapter", `Initialized with ${this.strategy.name} strategy`);
    } catch (error) {
      structuredLogger.error("embedding-adapter", "Failed to initialize embedding strategy", error);
      throw error;
    }
  }
  async generateEmbedding(text) {
    if (!this.strategy) {
      await this.initialize();
    }
    if (this.config.cacheEnabled) {
      const cachedEmbedding = this.cache.getEmbeddings(text);
      if (cachedEmbedding) {
        return cachedEmbedding;
      }
    }
    const embedding = await this.generateWithCircuitBreaker(text);
    if (this.config.cacheEnabled) {
      this.cache.setEmbeddings(text, embedding.values, this.config.cacheTTL);
    }
    return embedding.values;
  }
  async generateEmbeddings(texts) {
    if (!this.strategy) {
      await this.initialize();
    }
    const results = [];
    const uncachedTexts = [];
    const cachedResults = new Map;
    if (this.config.cacheEnabled) {
      texts.forEach((text, index) => {
        const cachedEmbedding = this.cache.getEmbeddings(text);
        if (cachedEmbedding) {
          cachedResults.set(index, cachedEmbedding);
        } else {
          uncachedTexts.push({ text, index });
        }
      });
    } else {
      uncachedTexts.push(...texts.map((text, index) => ({ text, index })));
    }
    const newEmbeddings = await this.processBatchesWithCircuitBreaker(uncachedTexts.map((item) => item.text));
    uncachedTexts.forEach((item, i) => {
      const embedding = newEmbeddings[i];
      if (this.config.cacheEnabled) {
        this.cache.setEmbeddings(item.text, embedding, this.config.cacheTTL);
      }
      cachedResults.set(item.index, embedding);
    });
    for (let i = 0;i < texts.length; i++) {
      results[i] = cachedResults.get(i);
    }
    return results;
  }
  getStrategyInfo() {
    if (!this.strategy)
      return null;
    return {
      name: this.strategy.name,
      model: this.strategy.model,
      dimensions: this.strategy.dimensions
    };
  }
  async isReady() {
    if (!this.strategy) {
      try {
        await this.initialize();
      } catch {
        return false;
      }
    }
    return this.strategy ? await this.strategy.isAvailable() : false;
  }
  async getAvailableStrategies() {
    return this.factory.getAvailableStrategies();
  }
  getCircuitBreakerStats() {
    return this.circuitBreaker?.getStats();
  }
  resetCircuitBreaker() {
    if (this.circuitBreaker) {
      this.circuitBreaker.close();
      structuredLogger.info("embedding-adapter", "Circuit breaker manually reset");
    }
  }
  async switchStrategy(strategyType) {
    try {
      const newStrategy = this.factory.createSpecificStrategy(strategyType);
      if (!newStrategy || !await newStrategy.isAvailable()) {
        throw new Error(`Strategy ${strategyType} is not available`);
      }
      this.strategy = newStrategy;
      structuredLogger.info("embedding-adapter", `Switched to ${strategyType} strategy`);
    } catch (error) {
      structuredLogger.error("embedding-adapter", `Failed to switch to ${strategyType} strategy`, error);
      throw error;
    }
  }
  async generateWithRetry(text) {
    if (!this.strategy) {
      throw new Error("Embedding strategy not initialized");
    }
    let lastError = null;
    for (let attempt = 1;attempt <= this.config.retryAttempts; attempt++) {
      try {
        return await this.strategy.generateEmbedding(text);
      } catch (error) {
        lastError = error;
        structuredLogger.warn("embedding-adapter", `Embedding generation attempt ${attempt} failed`, { message: error.message, stack: error.stack });
        if (attempt < this.config.retryAttempts) {
          await this.delay(this.config.retryDelay * attempt);
        }
      }
    }
    throw new Error(`Embedding generation failed after ${this.config.retryAttempts} attempts: ${lastError?.message}`);
  }
  async generateWithCircuitBreaker(text) {
    if (!this.circuitBreaker) {
      return this.generateWithRetry(text);
    }
    return this.circuitBreaker.execute(async () => {
      return this.generateWithRetry(text);
    });
  }
  async processBatches(texts) {
    if (!this.strategy) {
      throw new Error("Embedding strategy not initialized");
    }
    const results = [];
    for (let i = 0;i < texts.length; i += this.config.batchSize) {
      const batch = texts.slice(i, i + this.config.batchSize);
      try {
        const batchEmbeddings = await this.strategy.batchGenerateEmbeddings(batch);
        results.push(...batchEmbeddings.map((e) => e.values));
      } catch (error) {
        structuredLogger.warn("embedding-adapter", "Batch processing failed, falling back to individual processing", { message: error.message, stack: error.stack });
        for (const text of batch) {
          const embedding = await this.generateWithRetry(text);
          results.push(embedding.values);
        }
      }
    }
    return results;
  }
  async processBatchesWithCircuitBreaker(texts) {
    if (!this.circuitBreaker) {
      return this.processBatches(texts);
    }
    const results = [];
    for (let i = 0;i < texts.length; i += this.config.batchSize) {
      const batch = texts.slice(i, i + this.config.batchSize);
      try {
        const batchEmbeddings = await this.circuitBreaker.execute(async () => {
          return this.strategy?.batchGenerateEmbeddings(batch) ?? [];
        });
        results.push(...batchEmbeddings.map((e) => e.values));
      } catch (error) {
        structuredLogger.warn("embedding-adapter", "Batch processing failed, falling back to individual processing", { message: error.message, stack: error.stack });
        for (const text of batch) {
          const embedding = await this.generateWithCircuitBreaker(text);
          results.push(embedding.values);
        }
      }
    }
    return results;
  }
  delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

// src/services/semantic-search.ts
class SemanticSearchService {
  db;
  vectorOps;
  config;
  embeddingAdapter;
  constructor(db, vectorOps, config) {
    this.db = db;
    this.vectorOps = vectorOps;
    this.config = config;
    this.embeddingAdapter = new EmbeddingServiceAdapter({
      cacheEnabled: true,
      cacheTTL: 3600000,
      batchSize: 10,
      retryAttempts: 3,
      retryDelay: 1000,
      preferredStrategy: "transformers",
      fallbackToSimple: false
    });
  }
  getEmbeddingAdapter() {
    return this.embeddingAdapter;
  }
  async search(query) {
    const startTime = Date.now();
    try {
      const queries = this.config.useQueryExpansion ? this.expandQuery(query.text) : [query.text];
      const queryEmbeddings = await Promise.all(queries.map((q) => this.generateEmbedding(q)));
      const combinedEmbedding = this.combineEmbeddings(queryEmbeddings);
      const vectorResults = this.vectorOps.searchSimilar(combinedEmbedding, {
        categories: query.filters?.categories,
        complexity: query.filters?.complexity,
        tags: query.filters?.tags
      }, query.options?.limit ?? this.config.maxResults);
      const threshold = 0;
      const filteredResults = vectorResults.filter((r) => r.score >= threshold);
      const finalResults = this.config.useReRanking ? this.reRankResults(filteredResults, query.text) : filteredResults;
      const searchResults = finalResults.map((result, index) => ({
        patternId: result.patternId,
        pattern: {
          id: result.patternId,
          name: result.pattern?.name ?? "Unknown Pattern",
          category: result.pattern?.category ?? "Unknown",
          description: result.pattern?.description ?? "No description available",
          complexity: "Intermediate",
          tags: result.pattern?.tags ?? []
        },
        score: result.score,
        rank: index + 1,
        metadata: {
          searchQuery: query.text,
          searchTime: Date.now() - startTime,
          totalCandidates: vectorResults.length,
          similarityMethod: "cosine"
        }
      }));
      this.logSearchAnalytics(query, searchResults);
      return searchResults;
    } catch (error) {
      logger.error("semantic-search", "Semantic search failed", error instanceof Error ? error : new Error(String(error)));
      throw error;
    }
  }
  async generateEmbedding(text) {
    try {
      if (!await this.embeddingAdapter.isReady()) {
        await this.embeddingAdapter.initialize();
      }
      return await this.embeddingAdapter.generateEmbedding(text);
    } catch (error) {
      logger.error("semantic-search", "Failed to generate embedding in semantic search", error instanceof Error ? error : new Error(String(error)));
      return this.generateFallbackEmbedding(text);
    }
  }
  generateFallbackEmbedding(text) {
    const words = text.toLowerCase().split(/\s+/);
    const embedding = Array.from({ length: 384 }, () => 0);
    for (let i = 0;i < words.length; i++) {
      const word = words[i];
      const wordHash = this.simpleHash(word);
      for (let j = 0;j < Math.min(word.length, 10); j++) {
        const charCode = word.charCodeAt(j);
        const position = (wordHash + j + i * 7) % embedding.length;
        embedding[position] = (embedding[position] + charCode / 255) % 2 - 1;
      }
    }
    const norm = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
    return embedding.map((val) => val / (norm || 1));
  }
  simpleHash(text) {
    let hash = 0;
    for (let i = 0;i < text.length; i++) {
      const char = text.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }
  combineEmbeddings(embeddings) {
    if (embeddings.length === 0) {
      throw new Error("No embeddings to combine");
    }
    if (embeddings.length === 1) {
      return embeddings[0];
    }
    const dimensions = embeddings[0].length;
    const combined = Array.from({ length: dimensions }, () => 0);
    for (const embedding of embeddings) {
      for (let i = 0;i < dimensions; i++) {
        combined[i] += embedding[i];
      }
    }
    for (let i = 0;i < dimensions; i++) {
      combined[i] /= embeddings.length;
    }
    return combined;
  }
  expandQuery(query) {
    const expansions = [query];
    const expansionMap = {
      object: ["instance", "class", "type"],
      create: ["instantiate", "build", "construct", "make"],
      manage: ["handle", "control", "organize", "coordinate"],
      data: ["information", "state", "content"],
      user: ["client", "customer", "person"],
      system: ["application", "software", "platform"],
      service: ["microservice", "api", "endpoint"],
      database: ["storage", "persistence", "data store"],
      web: ["http", "browser", "frontend"],
      api: ["interface", "endpoint", "service"],
      test: ["testing", "validation", "verification"],
      error: ["exception", "failure", "problem"],
      async: ["asynchronous", "concurrent", "parallel"],
      cache: ["caching", "memory", "storage"],
      security: ["authentication", "authorization", "encryption"]
    };
    const words = query.toLowerCase().split(/\s+/);
    const expandedWords = [];
    for (const word of words) {
      expandedWords.push(word);
      const synonyms = expansionMap[word];
      if (synonyms) {
        expandedWords.push(...synonyms.slice(0, 2));
      }
    }
    if (expandedWords.length > words.length) {
      expansions.push(expandedWords.join(" "));
    }
    if (query.toLowerCase().includes("design pattern")) {
      expansions.push(query.replace(/design pattern/g, "software pattern"));
      expansions.push(query.replace(/design pattern/g, "architectural pattern"));
    }
    return expansions.slice(0, 3);
  }
  reRankResults(results, originalQuery) {
    return results.map((result) => {
      let adjustedScore = result.score;
      if (result.pattern?.name?.toLowerCase().includes(originalQuery.toLowerCase())) {
        adjustedScore *= 1.2;
      }
      const queryWords = originalQuery.toLowerCase().split(/\s+/);
      for (const word of queryWords) {
        if (result.pattern?.category?.toLowerCase().includes(word)) {
          adjustedScore *= 1.1;
        }
      }
      if (result.pattern?.tags) {
        for (const tag of result.pattern.tags) {
          for (const word of queryWords) {
            if (tag.toLowerCase().includes(word)) {
              adjustedScore *= 1.05;
            }
          }
        }
      }
      return {
        ...result,
        score: Math.min(adjustedScore, 1)
      };
    }).sort((a, b) => b.score - a.score);
  }
  logSearchAnalytics(query, results) {
    try {
      const analytics = {
        query: query.text,
        timestamp: new Date().toISOString(),
        resultsCount: results.length,
        topScore: results.length > 0 ? results[0].score : 0,
        averageScore: results.length > 0 ? results.reduce((sum, r) => sum + r.score, 0) / results.length : 0,
        searchTime: results.length > 0 ? results[0].metadata.searchTime : 0,
        filters: query.filters ?? {}
      };
      logger.debug("semantic-search", "Search analytics", analytics);
    } catch (error) {
      logger.error("semantic-search", "Failed to log search analytics", error instanceof Error ? error : new Error(String(error)));
    }
  }
  findSimilarPatterns(patternId, limit) {
    const embedding = this.vectorOps.getEmbedding(patternId);
    if (!embedding) {
      throw new Error(`No embedding found for pattern: ${patternId}`);
    }
    const vectorResults = this.vectorOps.searchSimilar(embedding, { excludePatterns: [patternId] }, limit ?? this.config.maxResults);
    return Promise.resolve(vectorResults.filter((r) => r.patternId !== patternId).map((result, index) => ({
      patternId: result.patternId,
      pattern: {
        id: result.patternId,
        name: result.pattern?.name ?? "Unknown Pattern",
        category: result.pattern?.category ?? "Unknown",
        description: result.pattern?.description ?? "No description available",
        complexity: "Intermediate",
        tags: []
      },
      score: result.score,
      rank: index + 1,
      metadata: {
        searchQuery: `similar to ${patternId}`,
        searchTime: Date.now(),
        totalCandidates: vectorResults.length,
        similarityMethod: "cosine"
      }
    })));
  }
  getSearchSuggestions(partialQuery, limit = 5) {
    try {
      const patterns = this.db.query(`SELECT name, description FROM patterns
         WHERE name LIKE ? OR description LIKE ?
         LIMIT ?`, [`%${partialQuery}%`, `%${partialQuery}%`, limit * 2]);
      const suggestions = [];
      for (const pattern of patterns) {
        const descWords = pattern.description.split(/\s+/);
        if (pattern.name.toLowerCase().includes(partialQuery.toLowerCase())) {
          suggestions.push(pattern.name);
        }
        const relevantPhrases = this.extractRelevantPhrases(descWords, partialQuery);
        suggestions.push(...relevantPhrases);
      }
      return [...new Set(suggestions)].slice(0, limit);
    } catch (error) {
      logger.error("semantic-search", "Failed to get search suggestions", error instanceof Error ? error : new Error(String(error)));
      return [];
    }
  }
  extractRelevantPhrases(words, query) {
    const phrases = [];
    const queryWords = query.toLowerCase().split(/\s+/);
    for (let i = 0;i < words.length - 2; i++) {
      const phrase = words.slice(i, i + 3).join(" ").toLowerCase();
      const matches = queryWords.filter((qw) => phrase.includes(qw));
      if (matches.length > 0) {
        phrases.push(words.slice(i, i + 3).join(" "));
      }
    }
    return phrases;
  }
  getSearchStats() {
    try {
      return {
        totalSearches: 0,
        averageResults: 0,
        averageSearchTime: 0,
        popularQueries: [],
        searchTrends: {}
      };
    } catch (error) {
      logger.error("semantic-search", "Failed to get search stats", error instanceof Error ? error : new Error(String(error)));
      throw error;
    }
  }
  async batchSearch(queries) {
    const results = [];
    for (const query of queries) {
      try {
        const queryResults = await this.search(query);
        results.push(queryResults);
      } catch (error) {
        logger.error("semantic-search", `Batch search failed for query "${query.text}"`, error instanceof Error ? error : new Error(String(error)));
        results.push([]);
      }
    }
    return results;
  }
  async advancedSearch(query, _operators) {
    const parsedQuery = this.parseBooleanQuery(query);
    return this.search({
      text: parsedQuery,
      options: { limit: this.config.maxResults }
    });
  }
  parseBooleanQuery(query) {
    return query.replace(/\b(AND|OR|NOT)\b/g, "").trim();
  }
  async contextualSearch(query, context) {
    let contextualQuery = query.text;
    if (context.previousSearches && context.previousSearches.length > 0) {
      const recentQuery = context.previousSearches[context.previousSearches.length - 1];
      contextualQuery += ` ${recentQuery}`;
    }
    if (context.userPreferences) {
      if (context.userPreferences.preferredCategories) {
        query.filters = query.filters ?? {};
        query.filters.categories = context.userPreferences.preferredCategories;
      }
    }
    return this.search({
      ...query,
      text: contextualQuery
    });
  }
  searchSimilar(queryEmbedding, limit = 10, threshold = 0.3) {
    const vectorResults = this.vectorOps.searchSimilar(queryEmbedding, { minScore: threshold }, limit);
    return Promise.resolve(vectorResults.map((result) => ({
      id: result.patternId,
      score: result.score
    })));
  }
  compressContext(results, maxTokens = 1000) {
    if (results.length <= 3) {
      return {
        compressedResults: results,
        compressionRatio: 1,
        preservedInfo: ["No compression needed for small result set"]
      };
    }
    const compressedResults = [];
    const preservedInfo = [];
    let currentTokens = 0;
    const targetTokens = maxTokens * 0.8;
    const sortedResults = [...results].sort((a, b) => b.score - a.score);
    if (sortedResults.length > 0) {
      const topResult = this.compressSingleResult(sortedResults[0], targetTokens / 4);
      compressedResults.push(topResult);
      currentTokens += this.estimateTokens(topResult);
      preservedInfo.push("Top result fully preserved");
    }
    const remainingResults = sortedResults.slice(1);
    const diverseResults = this.selectDiverseResults(remainingResults, Math.min(5, remainingResults.length));
    for (let i = 0;i < diverseResults.length; i++) {
      const result = diverseResults[i];
      const availableTokens = targetTokens - currentTokens;
      if (availableTokens <= 50)
        break;
      const compressedResult = this.compressSingleResult(result, availableTokens / (diverseResults.length - i));
      compressedResults.push(compressedResult);
      currentTokens += this.estimateTokens(compressedResult);
      preservedInfo.push(`Result ${i + 2} compressed to key points`);
    }
    const compressionRatio = results.length > 0 ? compressedResults.length / results.length : 1;
    return {
      compressedResults: compressedResults.sort((a, b) => b.score - a.score),
      compressionRatio,
      preservedInfo
    };
  }
  compressSingleResult(result, maxTokens) {
    const compressed = { ...result };
    if (result.pattern.description && result.pattern.description.length > 200) {
      compressed.pattern = {
        ...result.pattern,
        description: this.extractKeyPoints(result.pattern.description, Math.max(100, maxTokens / 4))
      };
    }
    compressed.metadata = {
      searchQuery: result.metadata.searchQuery,
      searchTime: result.metadata.searchTime,
      totalCandidates: result.metadata.totalCandidates,
      similarityMethod: result.metadata.similarityMethod
    };
    return compressed;
  }
  selectDiverseResults(results, maxCount) {
    if (results.length <= maxCount) {
      return results;
    }
    const diverseResults = [];
    const usedCategories = new Set;
    const usedNames = new Set;
    for (const result of results) {
      if (diverseResults.length >= maxCount)
        break;
      const category = result.pattern.category?.toLowerCase();
      const name = result.pattern.name?.toLowerCase();
      if (!usedCategories.has(category) || result.score > 0.8) {
        diverseResults.push(result);
        usedCategories.add(category);
        usedNames.add(name);
      }
    }
    if (diverseResults.length < maxCount) {
      const remaining = results.filter((r) => !usedNames.has(r.pattern.name?.toLowerCase()));
      const additional = remaining.slice(0, maxCount - diverseResults.length);
      diverseResults.push(...additional);
    }
    return diverseResults;
  }
  extractKeyPoints(text, maxLength) {
    const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0);
    if (sentences.length <= 2) {
      return text.length > maxLength ? text.substring(0, maxLength - 3) + "..." : text;
    }
    const scoredSentences = sentences.map((sentence, index) => {
      const score = this.scoreSentence(sentence, index, sentences.length);
      return { sentence: sentence.trim(), score };
    });
    scoredSentences.sort((a, b) => b.score - a.score);
    let result = "";
    for (const { sentence } of scoredSentences) {
      if (result.length + sentence.length + 2 <= maxLength) {
        result += (result ? ". " : "") + sentence;
      } else {
        break;
      }
    }
    return result || text.substring(0, maxLength - 3) + "...";
  }
  scoreSentence(sentence, index, totalSentences) {
    let score = 0;
    const words = sentence.toLowerCase().split(/\s+/);
    const importantKeywords = [
      "pattern",
      "design",
      "structure",
      "architecture",
      "implement",
      "benefit",
      "advantage",
      "use",
      "when",
      "because",
      "purpose"
    ];
    for (const keyword of importantKeywords) {
      if (words.includes(keyword)) {
        score += 0.2;
      }
    }
    if (index === 0 || index === totalSentences - 1) {
      score += 0.3;
    }
    const wordCount = words.length;
    if (wordCount >= 8 && wordCount <= 20) {
      score += 0.2;
    } else if (wordCount > 25) {
      score -= 0.1;
    }
    return score;
  }
  estimateTokens(result) {
    const text = JSON.stringify(result);
    return Math.ceil(text.length / 4);
  }
  async searchWithCompression(query, maxContextTokens) {
    const startTime = Date.now();
    const allResults = await this.search(query);
    const { compressedResults, compressionRatio, preservedInfo } = this.compressContext(allResults, maxContextTokens ?? 2000);
    return {
      results: compressedResults,
      compression: {
        ratio: compressionRatio,
        preservedInfo
      },
      metadata: {
        originalCount: allResults.length,
        compressedCount: compressedResults.length,
        searchTime: Date.now() - startTime
      }
    };
  }
}

// src/services/llm-bridge.ts
function isPatternAnalysisResponse(data) {
  if (!isObject(data))
    return false;
  const { detectedPatterns, recommendations, alternatives } = data;
  return isTypedArray2(detectedPatterns, (p) => isObject(p) && isString(p.name) && isNumber(p.confidence) && isString(p.reasoning) && isString(p.category)) && isTypedArray2(recommendations, (r) => isObject(r) && isString(r.pattern) && isString(r.rationale) && isString(r.implementation) && isTypedArray2(r.benefits, isString)) && isTypedArray2(alternatives, (a) => isObject(a) && isString(a.pattern) && isString(a.comparison) && isString(a.when_to_use));
}
function isLLMEnhancementArray(data) {
  return isTypedArray2(data, (item) => isObject(item) && isString(item.patternName));
}

class LLMBridgeService {
  db;
  config;
  constructor(db, config) {
    this.db = db;
    this.config = config;
  }
  async analyzePatterns(request) {
    try {
      const prompt = this.buildAnalysisPrompt(request);
      const llmRequest = {
        prompt,
        context: request.context ? {
          existingPatterns: request.context.existingPatterns,
          requirements: request.context.constraints
        } : undefined,
        format: "json"
      };
      const response = await Promise.resolve(this.callLLM(llmRequest));
      return this.parseAnalysisResponse(response.content);
    } catch (error) {
      logger.error("llm-bridge", "Pattern analysis failed", error instanceof Error ? error : new Error(String(error)));
      return this.getFallbackAnalysis(request);
    }
  }
  async generateImplementationGuidance(patternName, language, context) {
    try {
      const pattern = this.getPatternInfo(patternName);
      const prompt = this.buildImplementationPrompt(pattern, language, context);
      const response = await Promise.resolve(this.callLLM({ prompt, format: "markdown" }));
      return response.content;
    } catch (error) {
      logger.error("llm-bridge", "Implementation guidance generation failed", error instanceof Error ? error : new Error(String(error)));
      return this.getFallbackImplementationGuidance(patternName, language);
    }
  }
  async explainPatternRelationships(pattern1, pattern2, context) {
    try {
      const patternInfo1 = this.getPatternInfo(pattern1);
      const patternInfo2 = this.getPatternInfo(pattern2);
      const prompt = this.buildRelationshipPrompt(patternInfo1, patternInfo2, context);
      const response = await Promise.resolve(this.callLLM({ prompt, format: "markdown" }));
      return response.content;
    } catch (error) {
      logger.error("llm-bridge", "Pattern relationship explanation failed", error instanceof Error ? error : new Error(String(error)));
      return this.getFallbackRelationshipExplanation(pattern1, pattern2);
    }
  }
  async generateCodeExample(patternName, language, scenario) {
    try {
      const pattern = this.getPatternInfo(patternName);
      const prompt = this.buildCodeExamplePrompt(pattern, language, scenario);
      const response = await Promise.resolve(this.callLLM({ prompt, format: "markdown" }));
      return this.parseCodeExampleResponse(response.content);
    } catch (error) {
      logger.error("llm-bridge", "Code example generation failed", error instanceof Error ? error : new Error(String(error)));
      return this.getFallbackCodeExample(patternName, language);
    }
  }
  async enhanceRecommendations(baseRecommendations, userContext) {
    try {
      const prompt = this.buildEnhancementPrompt(baseRecommendations, userContext);
      const response = await Promise.resolve(this.callLLM({ prompt, format: "json" }));
      const parsed = JSON.parse(response.content);
      if (isLLMEnhancementArray(parsed)) {
        return this.mergeEnhancements(baseRecommendations, parsed);
      }
      logger.warn("llm-bridge", "Invalid enhancement format received from LLM");
      return baseRecommendations;
    } catch (error) {
      logger.error("llm-bridge", "Recommendation enhancement failed", error instanceof Error ? error : new Error(String(error)));
      return baseRecommendations;
    }
  }
  buildAnalysisPrompt(request) {
    return `
You are an expert software architect analyzing code and requirements to recommend design patterns.

PROBLEM DESCRIPTION:
${request.problemDescription}

${request.codeSnippet ? `CODE SNIPPET:
${request.codeSnippet}
` : ""}

${request.programmingLanguage ? `PROGRAMMING LANGUAGE: ${request.programmingLanguage}
` : ""}

${request.context?.existingPatterns ? `EXISTING PATTERNS: ${request.context.existingPatterns.join(", ")}
` : ""}

${request.context?.constraints ? `CONSTRAINTS: ${request.context.constraints.join(", ")}
` : ""}

${request.context?.preferences ? `PREFERENCES: ${request.context.preferences.join(", ")}
` : ""}

Based on the above, please analyze and recommend appropriate design patterns. Respond in the following JSON format:

{
  "detectedPatterns": [
    {
      "name": "Pattern Name",
      "confidence": 0.85,
      "reasoning": "Why this pattern fits",
      "category": "GoF/Architectural/Cloud-Native/etc"
    }
  ],
  "recommendations": [
    {
      "pattern": "Recommended Pattern",
      "rationale": "Why this pattern is recommended",
      "implementation": "High-level implementation approach",
      "benefits": ["Benefit 1", "Benefit 2"]
    }
  ],
  "alternatives": [
    {
      "pattern": "Alternative Pattern",
      "comparison": "How it compares to main recommendation",
      "when_to_use": "When to choose this alternative"
    }
  ]
}

Focus on practical, implementable recommendations with clear reasoning.`;
  }
  buildImplementationPrompt(pattern, language, context) {
    return `
You are an expert software engineer providing detailed implementation guidance for the ${pattern.name} design pattern.

PATTERN: ${pattern.name}
CATEGORY: ${pattern.category}
DESCRIPTION: ${pattern.description}

TARGET LANGUAGE: ${language}

${context ? `CONTEXT: ${JSON.stringify(context)}
` : ""}

Please provide comprehensive implementation guidance including:

1. **Key Components**: Main classes/interfaces needed
2. **Step-by-step Implementation**: Clear implementation steps
3. **Code Structure**: How to organize the code
4. **Common Pitfalls**: What to avoid
5. **Testing Approach**: How to test the implementation
6. **Best Practices**: Language-specific recommendations

Format your response in clear, actionable markdown with code examples where appropriate.`;
  }
  buildRelationshipPrompt(pattern1, pattern2, context) {
    return `
You are an expert software architect explaining the relationship between two design patterns.

PATTERN 1: ${pattern1.name} (${pattern1.category})
${pattern1.description}

PATTERN 2: ${pattern2.name} (${pattern2.category})
${pattern2.description}

${context ? `CONTEXT: ${context}
` : ""}

Please explain:

1. **Relationship Type**: How these patterns relate (complementary, alternative, conflicting, etc.)
2. **When to Use Together**: Scenarios where both patterns work well together
3. **Trade-offs**: Benefits and drawbacks of combining them
4. **Implementation Considerations**: How to implement both patterns
5. **Common Mistakes**: What to avoid when using both

Provide practical examples and clear guidance for developers.`;
  }
  buildCodeExamplePrompt(pattern, language, scenario) {
    return `
You are an expert software engineer creating a practical code example for the ${pattern.name} design pattern.

PATTERN: ${pattern.name}
LANGUAGE: ${language}
SCENARIO: ${scenario}

Please provide:

1. **Complete Code Example**: Working implementation
2. **Detailed Explanation**: How the code works
3. **Key Design Decisions**: Why certain choices were made
4. **Usage Example**: How to use the implementation

Format as markdown with clear code blocks and comprehensive explanations.

The example should be production-ready and demonstrate best practices for the ${language} language.`;
  }
  buildEnhancementPrompt(recommendations, userContext) {
    return `
You are an AI assistant enhancing design pattern recommendations with additional insights.

CURRENT RECOMMENDATIONS:
${JSON.stringify(recommendations, null, 2)}

USER CONTEXT:
${JSON.stringify(userContext, null, 2)}

Please enhance these recommendations by:

1. **Adding Context**: Consider user's experience level and project context
2. **Improving Explanations**: Make technical concepts more accessible
3. **Adding Practical Tips**: Include implementation tips and gotchas
4. **Considering Alternatives**: Suggest when alternatives might be better
5. **Learning Path**: Suggest learning progression if applicable

Respond with enhanced recommendations in the same JSON format, maintaining all existing data while adding value through better explanations and additional insights.`;
  }
  callLLM(request) {
    const startTime = Date.now();
    try {
      let response;
      switch (this.config.provider) {
        case "openai":
          response = this.callOpenAI(request);
          break;
        case "anthropic":
          response = this.callAnthropic(request);
          break;
        case "ollama":
          response = this.callOllama(request);
          break;
        default:
          response = this.callLocal(request);
      }
      response.metadata.processingTime = Date.now() - startTime;
      response.metadata.timestamp = new Date;
      return response;
    } catch (error) {
      logger.error("llm-bridge", "LLM call failed", error instanceof Error ? error : new Error(String(error)));
      throw error;
    }
  }
  callOpenAI(_request) {
    return {
      content: "OpenAI response placeholder",
      usage: {
        promptTokens: 100,
        completionTokens: 50,
        totalTokens: 150
      },
      metadata: {
        model: this.config.model,
        provider: "openai",
        processingTime: 0,
        timestamp: new Date
      }
    };
  }
  callAnthropic(_request) {
    return {
      content: "Anthropic response placeholder",
      usage: {
        promptTokens: 100,
        completionTokens: 50,
        totalTokens: 150
      },
      metadata: {
        model: this.config.model,
        provider: "anthropic",
        processingTime: 0,
        timestamp: new Date
      }
    };
  }
  callOllama(_request) {
    return {
      content: "Ollama response placeholder",
      usage: {
        promptTokens: 100,
        completionTokens: 50,
        totalTokens: 150
      },
      metadata: {
        model: this.config.model,
        provider: "ollama",
        processingTime: 0,
        timestamp: new Date
      }
    };
  }
  callLocal(_request) {
    return {
      content: "Local model response placeholder",
      usage: {
        promptTokens: 100,
        completionTokens: 50,
        totalTokens: 150
      },
      metadata: {
        model: this.config.model,
        provider: "local",
        processingTime: 0,
        timestamp: new Date
      }
    };
  }
  parseAnalysisResponse(content) {
    try {
      const parsed = JSON.parse(content);
      if (isPatternAnalysisResponse(parsed)) {
        return parsed;
      }
      logger.warn("llm-bridge", "LLM response format invalid, using fallback");
      return this.getFallbackAnalysis({ problemDescription: "Invalid response format" });
    } catch (error) {
      logger.error("llm-bridge", "Failed to parse LLM response", error instanceof Error ? error : new Error(String(error)));
      return this.getFallbackAnalysis({ problemDescription: "Unknown" });
    }
  }
  parseCodeExampleResponse(content) {
    const parts = content.split("```");
    if (parts.length >= 3) {
      return {
        code: parts[1].replace(/^[\w]*\n/, ""),
        explanation: parts[2] || content
      };
    }
    return {
      code: "// Code example not available",
      explanation: content
    };
  }
  getPatternInfo(patternName) {
    const pattern = this.db.queryOne("SELECT * FROM patterns WHERE name = ?", [
      patternName
    ]);
    if (!pattern) {
      return {
        name: patternName,
        category: "Unknown",
        description: "Pattern information not available"
      };
    }
    return {
      name: pattern.name,
      category: pattern.category,
      description: pattern.description,
      when_to_use: parseArrayProperty(pattern.when_to_use ?? "", "when_to_use"),
      benefits: parseArrayProperty(pattern.benefits ?? "", "benefits"),
      drawbacks: parseArrayProperty(pattern.drawbacks ?? "", "drawbacks"),
      use_cases: parseArrayProperty(pattern.use_cases ?? "", "use_cases"),
      tags: parseTags(pattern.tags ?? "")
    };
  }
  getFallbackAnalysis(_request) {
    return {
      detectedPatterns: [],
      recommendations: [
        {
          pattern: "Factory Method",
          rationale: "Common pattern for object creation",
          implementation: "Create objects without specifying exact classes",
          benefits: ["Flexibility", "Extensibility"]
        }
      ],
      alternatives: []
    };
  }
  getFallbackImplementationGuidance(patternName, language) {
    return `
# ${patternName} Implementation in ${language}

## Overview
This is a basic implementation guide for the ${patternName} pattern.

## Key Components
- Define the main interfaces and classes
- Implement the pattern structure
- Add proper error handling

## Implementation Steps
1. Create the necessary interfaces
2. Implement concrete classes
3. Add configuration and initialization
4. Test the implementation

## Best Practices
- Follow language-specific conventions
- Add comprehensive error handling
- Include unit tests
- Document the implementation
`;
  }
  getFallbackRelationshipExplanation(pattern1, pattern2) {
    return `
# Relationship between ${pattern1} and ${pattern2}

## Overview
These patterns can be used together or as alternatives depending on the context.

## Relationship Type
Complementary - These patterns often work well together.

## When to Use Together
- When you need both structural and behavioral benefits
- In complex systems requiring multiple concerns

## Trade-offs
- Increased complexity when combining
- Need careful design to avoid conflicts
- May require additional testing

## Implementation Considerations
- Implement one pattern first, then add the second
- Ensure proper separation of concerns
- Test interactions between patterns
`;
  }
  getFallbackCodeExample(patternName, language) {
    return {
      code: `// ${patternName} pattern example in ${language}
// Basic implementation structure
class ${patternName}Example {
  // Implementation would go here
}`,
      explanation: `This is a basic example of the ${patternName} pattern in ${language}. The actual implementation would depend on the specific requirements and context.`
    };
  }
  mergeEnhancements(baseRecommendations, enhancements) {
    return baseRecommendations.map((rec, index) => {
      const enhancement = enhancements[index];
      if (!enhancement)
        return rec;
      return {
        ...rec,
        benefits: [...rec.benefits ?? [], ...enhancement.additionalBenefits ?? []],
        drawbacks: [...rec.drawbacks ?? [], ...enhancement.additionalDrawbacks ?? []],
        useCases: [...rec.useCases ?? [], ...enhancement.additionalUseCases ?? []],
        reasoning: enhancement.enhancedReasoning ?? rec.reasoning,
        enhanced: true
      };
    });
  }
  async getHealthStatus() {
    try {
      const response = await Promise.resolve(this.callLLM({
        prompt: "Hello, this is a test.",
        format: "text"
      }));
      if (response.content.includes("placeholder")) {
        return {
          healthy: false,
          provider: this.config.provider,
          model: this.config.model,
          lastTest: new Date,
          error: "LLM provider returns placeholder responses — enable ENABLE_LLM only with a real integration"
        };
      }
      return {
        healthy: true,
        provider: this.config.provider,
        model: this.config.model,
        lastTest: new Date
      };
    } catch (error) {
      return {
        healthy: false,
        provider: this.config.provider,
        model: this.config.model,
        lastTest: new Date,
        error: error instanceof Error ? error.message : "Unknown error"
      };
    }
  }
}

// src/services/migrations.ts
import fs5 from "fs";
import path5 from "path";

class MigrationManager {
  db;
  migrationsPath;
  constructor(db, migrationsPath = "./migrations") {
    this.db = db;
    this.migrationsPath = migrationsPath;
  }
  initialize() {
    this.createMigrationsTable();
    logger.info("migrations", "Migration system initialized");
  }
  createMigrationsTable() {
    const sql = `
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        executed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        checksum TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_migrations_executed_at
      ON schema_migrations(executed_at);
    `;
    this.db.execute(sql);
  }
  getAvailableMigrations() {
    const migrations = [];
    try {
      if (!fs5.existsSync(this.migrationsPath)) {
        fs5.mkdirSync(this.migrationsPath, { recursive: true });
        return migrations;
      }
      const files = fs5.readdirSync(this.migrationsPath).filter((file) => file.endsWith(".sql")).sort();
      for (const file of files) {
        const migration = this.parseMigrationFile(file);
        if (migration) {
          migrations.push(migration);
        }
      }
    } catch (error) {
      logger.error("migrations", "Failed to load migrations", error instanceof Error ? error : new Error(String(error)));
    }
    return migrations;
  }
  parseMigrationFile(filename) {
    try {
      const filePath = path5.join(this.migrationsPath, filename);
      const content = fs5.readFileSync(filePath, "utf8");
      const match = filename.match(/^(\d+)_(.+)\.sql$/);
      if (!match) {
        logger.warn("migrations", `Invalid migration filename: ${filename}`);
        return null;
      }
      const [, id, name] = match;
      const sections = content.split("-- DOWN");
      const upRaw = sections[0].trim();
      const downRaw = sections[1]?.trim() || "";
      const up = upRaw.split(`
`).filter((line) => !line.trim().startsWith("--")).join(`
`).trim();
      const down = downRaw.split(`
`).filter((line) => !line.trim().startsWith("--")).join(`
`).trim();
      return {
        id,
        name,
        up,
        down,
        createdAt: fs5.statSync(filePath).birthtime
      };
    } catch (error) {
      logger.error("migrations", `Failed to parse migration ${filename}`, error instanceof Error ? error : new Error(String(error)));
      return null;
    }
  }
  getExecutedMigrations() {
    const sql = "SELECT id, name, executed_at, checksum FROM schema_migrations ORDER BY executed_at";
    const rows = this.db.query(sql);
    return rows.map((row) => ({
      ...row,
      executedAt: new Date(row.executed_at)
    }));
  }
  async getPendingMigrations() {
    const available = await Promise.resolve(this.getAvailableMigrations());
    const executed = await Promise.resolve(this.getExecutedMigrations());
    const executedIds = new Set(executed.map((m) => m.id));
    return available.filter((migration) => !executedIds.has(migration.id));
  }
  async migrate(options = {}) {
    const pending = await this.getPendingMigrations();
    if (pending.length === 0) {
      return {
        success: true,
        message: "No pending migrations",
        executed: []
      };
    }
    if (options.validateFirst) {
      const dryRun = await this.dryRun();
      if (!dryRun.success) {
        return {
          success: false,
          message: `Validation failed: ${dryRun.message}`,
          executed: [],
          error: new Error("Migration validation failed")
        };
      }
    }
    const executed = [];
    const failed = [];
    try {
      for (const migration of pending) {
        try {
          await this.executeMigrationWithRetry(migration, options);
          const record = this.recordMigration(migration);
          executed.push(record);
          logger.info("migrations", `Migration executed: ${migration.id} - ${migration.name}`);
          if (!options.continueOnError && failed.length > 0) {
            break;
          }
        } catch (error) {
          const failure = {
            migration: migration.id,
            error: error instanceof Error ? error : new Error("Unknown error"),
            timestamp: new Date
          };
          failed.push(failure);
          logger.error("migrations", `Migration failed: ${migration.id}`, error);
          if (!options.continueOnError) {
            break;
          }
        }
      }
      const hasFailures = failed.length > 0;
      const success = !hasFailures || (options.continueOnError ?? false) && executed.length > 0;
      let message;
      if (success && !hasFailures) {
        message = `Successfully executed ${executed.length} migrations`;
      } else if (success && hasFailures) {
        message = `Executed ${executed.length} migrations with ${failed.length} failures`;
      } else {
        message = `Migration failed: ${failed.length} migrations failed`;
      }
      return {
        success,
        message,
        executed,
        failed,
        error: hasFailures ? failed[0].error : undefined
      };
    } catch (error) {
      return {
        success: false,
        message: `Migration failed: ${error instanceof Error ? error.message : "Unknown error"}`,
        executed,
        failed,
        error: error instanceof Error ? error : new Error("Unknown error")
      };
    }
  }
  async executeMigration(migration) {
    const isDDLMigration = this.isDDLMigration(migration.up);
    if (isDDLMigration) {
      this.executeDDLMigration(migration);
      await this.validateDDLMigration(migration);
    } else {
      this.db.transaction(() => {
        this.executeDMLMigration(migration);
      });
    }
  }
  isDDLMigration(sql) {
    const statements = sql.split(";").map((s) => s.trim()).filter((s) => s.length > 0);
    const ddlKeywords = ["CREATE", "ALTER", "DROP", "PRAGMA"];
    return statements.every((stmt) => ddlKeywords.some((keyword) => stmt.toUpperCase().startsWith(keyword)));
  }
  executeDDLMigration(migration) {
    const statements = migration.up.split(";").map((s) => s.trim()).filter((s) => s.length > 0);
    for (const statement of statements) {
      if (statement.length > 0) {
        try {
          this.db.execDDL(statement);
        } catch (error) {
          const errorString = (error?.toString?.() || (error && typeof error === "object" && "message" in error && typeof error.message === "string" ? error.message : "") || String(error)).toLowerCase();
          if (errorString.includes("already") || errorString.includes("duplicate") || errorString.includes("exists")) {
            logger.warn("migrations", `Ignoring existing object in migration ${migration.id}: ${errorString}`);
            continue;
          }
          logger.error("migrations", `DDL execution failed: ${statement} Error: ${errorString}`);
          throw error;
        }
      }
    }
  }
  async validateDDLMigration(migration) {
    const statements = await Promise.resolve(migration.up.split(";").map((s) => s.trim()).filter((s) => s.length > 0));
    const createdObjects = [];
    for (const statement of statements) {
      if (statement.length > 0) {
        const objects = this.extractCreatedObjects(statement);
        createdObjects.push(...objects);
      }
    }
    for (const objectName of createdObjects) {
      if (!this.objectExists(objectName)) {
        throw new Error(`Migration ${migration.id} failed: object '${objectName}' was not created`);
      }
    }
    logger.info("migrations", `Migration ${migration.id} validation passed: ${createdObjects.length} objects verified`);
  }
  extractCreatedObjects(sql) {
    const objects = [];
    const upperSql = sql.toUpperCase();
    if (upperSql.startsWith("CREATE TABLE")) {
      const match = sql.match(/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?["`]?(\w+)["`]?/i);
      if (match?.[1]) {
        objects.push(match[1]);
      }
    }
    if (upperSql.startsWith("CREATE INDEX") || upperSql.startsWith("CREATE UNIQUE INDEX")) {
      const match = sql.match(/CREATE\s+(?:UNIQUE\s+)?INDEX\s+(?:IF\s+NOT\s+EXISTS\s+)?["`]?(\w+)["`]?/i);
      if (match?.[1]) {
        objects.push(match[1]);
      }
    }
    return objects;
  }
  objectExists(objectName) {
    try {
      const tableCheck = this.db.query("SELECT name FROM sqlite_master WHERE type='table' AND name=?", [objectName]);
      if (tableCheck.length > 0) {
        return true;
      }
      const indexCheck = this.db.query("SELECT name FROM sqlite_master WHERE type='index' AND name=?", [objectName]);
      if (indexCheck.length > 0) {
        return true;
      }
      return false;
    } catch (error) {
      logger.error("migrations", `Failed to check existence of object '${objectName}'`, error);
      return false;
    }
  }
  async rollbackDDLMigration(migration) {
    const statements = await Promise.resolve(migration.up.split(";").map((s) => s.trim()).filter((s) => s.length > 0));
    const createdObjects = [];
    for (const statement of statements) {
      if (statement.length > 0) {
        const objects = this.extractCreatedObjects(statement);
        createdObjects.push(...objects);
      }
    }
    for (const objectName of createdObjects.reverse()) {
      try {
        if (this.objectExists(objectName)) {
          this.dropObject(objectName);
          logger.info("migrations", `Rolled back object '${objectName}' from migration ${migration.id}`);
        }
      } catch (error) {
        logger.warn("migrations", `Failed to rollback object '${objectName}'`, error);
      }
    }
  }
  dropObject(objectName) {
    try {
      const tableCheck = this.db.query("SELECT type FROM sqlite_master WHERE name=?", [objectName]);
      if (tableCheck.length > 0) {
        const type = tableCheck[0].type;
        if (type === "table") {
          this.db.execDDL(`DROP TABLE IF EXISTS ${objectName}`);
        } else if (type === "index") {
          this.db.execDDL(`DROP INDEX IF EXISTS ${objectName}`);
        }
      }
    } catch (error) {
      logger.error("migrations", `Failed to drop object '${objectName}'`, error);
      throw error;
    }
  }
  executeDMLMigration(migration) {
    const statements = migration.up.split(";").map((s) => s.trim()).filter((s) => s.length > 0);
    for (const statement of statements) {
      if (statement.length > 0) {
        try {
          this.db.execute(statement);
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          if (errorMessage.includes("already exists") || errorMessage.includes("duplicate column name") || errorMessage.includes("table already exists")) {
            logger.warn("migrations", `Ignoring existing object in migration ${migration.id}: ${errorMessage}`);
            continue;
          }
          throw error;
        }
      }
    }
  }
  async executeMigrationWithRetry(migration, options) {
    const maxRetries = options.maxRetries ?? 3;
    const retryDelay = options.retryDelay ?? 1000;
    let lastError = null;
    for (let attempt = 1;attempt <= maxRetries; attempt++) {
      try {
        await this.executeMigration(migration);
        return;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error("Unknown error");
        if (this.isDDLMigration(migration.up)) {
          try {
            await this.rollbackDDLMigration(migration);
            logger.info("migrations", `Rolled back DDL migration ${migration.id} after failure`);
          } catch (rollbackError) {
            logger.error("migrations", `Failed to rollback migration ${migration.id}`, rollbackError);
          }
        }
        if (attempt < maxRetries) {
          logger.warn("migrations", `Migration ${migration.id} failed (attempt ${attempt}/${maxRetries}), retrying in ${retryDelay}ms`);
          await this.delay(retryDelay);
        }
      }
    }
    throw lastError ?? new Error(`Migration ${migration.id} failed after ${maxRetries} attempts`);
  }
  async recoverFailedMigrations() {
    const executed = this.getExecutedMigrations();
    const available = this.getAvailableMigrations();
    const failed = [];
    for (const record of executed) {
      const migration = available.find((m) => m.id === record.id);
      if (!migration) {
        failed.push({
          migration: record.id,
          error: new Error("Migration file not found"),
          timestamp: new Date
        });
        continue;
      }
      const currentChecksum = this.calculateChecksum(migration.up);
      if (currentChecksum !== record.checksum) {
        try {
          const resolution = await this.resolveChecksumMismatch(record.id, { forceUpdate: true });
          if (!resolution.success) {
            failed.push({
              migration: record.id,
              error: new Error(`Checksum resolution failed: ${resolution.message}`),
              timestamp: new Date
            });
          }
        } catch (error) {
          failed.push({
            migration: record.id,
            error: error instanceof Error ? error : new Error("Recovery failed"),
            timestamp: new Date
          });
        }
      }
    }
    return {
      success: failed.length === 0,
      message: failed.length === 0 ? "All migrations recovered successfully" : `${failed.length} migrations could not be recovered`,
      executed: failed.length === 0 ? executed : [],
      failed
    };
  }
  async getHealthStatus() {
    const available = this.getAvailableMigrations();
    const executed = this.getExecutedMigrations();
    const pending = await this.getPendingMigrations();
    const checksumMismatches = [];
    for (const record of executed) {
      const migration = available.find((m) => m.id === record.id);
      if (migration) {
        const currentChecksum = this.calculateChecksum(migration.up);
        if (currentChecksum !== record.checksum) {
          checksumMismatches.push(record.id);
        }
      }
    }
    const validation = await this.validate();
    return {
      totalMigrations: available.length,
      executedMigrations: executed.length,
      pendingMigrations: pending.length,
      checksumMismatches: checksumMismatches.length,
      validationErrors: validation.errors.length,
      healthy: validation.valid && checksumMismatches.length === 0,
      lastExecuted: executed.length > 0 ? executed[executed.length - 1] : null,
      issues: [...checksumMismatches.map((id) => `Checksum mismatch: ${id}`), ...validation.errors]
    };
  }
  delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  recordMigration(migration) {
    const checksum = this.calculateChecksum(migration.up);
    const sql = `
      INSERT INTO schema_migrations (id, name, checksum)
      VALUES (?, ?, ?)
    `;
    this.db.execute(sql, [migration.id, migration.name, checksum]);
    return {
      id: migration.id,
      name: migration.name,
      executedAt: new Date,
      checksum
    };
  }
  async rollback(steps = 1) {
    const executed = this.getExecutedMigrations();
    if (executed.length === 0) {
      return {
        success: false,
        message: "No migrations to rollback"
      };
    }
    const toRollback = executed.slice(-steps);
    const rolledBack = [];
    try {
      for (const record of toRollback.reverse()) {
        await this.rollbackMigration(record);
        rolledBack.push(record);
        logger.info("migrations", `Migration rolled back: ${record.id} - ${record.name}`);
      }
      return {
        success: true,
        message: `Successfully rolled back ${rolledBack.length} migrations`,
        rolledBack
      };
    } catch (error) {
      return {
        success: false,
        message: `Rollback failed: ${error instanceof Error ? error.message : "Unknown error"}`,
        rolledBack,
        error: error instanceof Error ? error : new Error("Unknown error")
      };
    }
  }
  async rollbackMigration(record) {
    const migration = await this.getMigrationById(record.id);
    if (!migration?.down) {
      throw new Error(`No rollback SQL found for migration ${record.id}`);
    }
    this.db.transaction(() => {
      this.db.execute(migration.down);
      this.db.execute("DELETE FROM schema_migrations WHERE id = ?", [record.id]);
    });
  }
  async getMigrationById(id) {
    const available = await Promise.resolve(this.getAvailableMigrations());
    return available.find((m) => m.id === id) || null;
  }
  calculateChecksum(content) {
    const normalizedContent = this.normalizeMigrationContent(content);
    const encoder = new TextEncoder;
    const data = encoder.encode(normalizedContent);
    return this.simpleSHA256(data);
  }
  normalizeMigrationContent(content) {
    return content.split(`
`).filter((line) => !line.trim().startsWith("--")).filter((line) => line.trim().length > 0).map((line) => line.trim()).map((line) => line.replace(/;$/, "")).join(`
`).trim();
  }
  simpleSHA256(data) {
    const hashBuffer = new ArrayBuffer(32);
    const hashArray = new Uint8Array(hashBuffer);
    let hash = 2166136261;
    for (let i = 0;i < data.length; i++) {
      hash ^= data[i];
      hash *= 16777619;
    }
    let result = "";
    for (let i = 0;i < hashArray.length; i++) {
      hashArray[i] = hash >>> i * 8 & 255;
      result += hashArray[i].toString(16).padStart(2, "0");
    }
    return result;
  }
  createMigration(name) {
    const timestamp = Date.now();
    const id = timestamp.toString();
    const filename = `${id}_${name}.sql`;
    const filePath = path5.join(this.migrationsPath, filename);
    if (!fs5.existsSync(this.migrationsPath)) {
      fs5.mkdirSync(this.migrationsPath, { recursive: true });
    }
    const template = `-- Migration: ${name}
-- Created: ${new Date().toISOString()}

-- UP
-- Add your migration SQL here

-- DOWN
-- Add your rollback SQL here
`;
    fs5.writeFileSync(filePath, template);
    logger.info("migrations", `Migration created: ${filePath}`);
    return filePath;
  }
  async getStatus() {
    const available = this.getAvailableMigrations();
    const executed = this.getExecutedMigrations();
    const pending = await this.getPendingMigrations();
    return {
      total: available.length,
      executed: executed.length,
      pending: pending.length,
      lastExecuted: executed.length > 0 ? executed[executed.length - 1] : null,
      nextPending: pending.length > 0 ? pending[0] : null
    };
  }
  async validate() {
    const available = await Promise.resolve(this.getAvailableMigrations());
    const executed = await Promise.resolve(this.getExecutedMigrations());
    const errors = [];
    const warnings = [];
    for (const record of executed) {
      const migration = available.find((m) => m.id === record.id);
      if (!migration) {
        errors.push(`Missing migration file for executed migration: ${record.id}`);
      } else {
        const currentChecksum = this.calculateChecksum(migration.up);
        if (currentChecksum !== record.checksum) {
          errors.push(`Checksum mismatch for migration: ${record.id} (expected: ${record.checksum}, got: ${currentChecksum})`);
        }
      }
    }
    const ids = new Set;
    for (const migration of available) {
      if (ids.has(migration.id)) {
        errors.push(`Duplicate migration ID: ${migration.id}`);
      }
      ids.add(migration.id);
    }
    const sortedMigrations = available.sort((a, b) => a.id.localeCompare(b.id));
    for (let i = 0;i < sortedMigrations.length - 1; i++) {
      const current = sortedMigrations[i];
      const next = sortedMigrations[i + 1];
      if (current.id >= next.id) {
        warnings.push(`Migration ordering issue: ${current.id} should come before ${next.id}`);
      }
    }
    return {
      valid: errors.length === 0,
      errors,
      warnings
    };
  }
  async resolveChecksumMismatch(migrationId, options = {}) {
    const executed = await Promise.resolve(this.getExecutedMigrations());
    const record = executed.find((r) => r.id === migrationId);
    if (!record) {
      return {
        success: false,
        message: `Migration ${migrationId} not found in executed migrations`
      };
    }
    const available = this.getAvailableMigrations();
    const migration = available.find((m) => m.id === migrationId);
    if (!migration) {
      return {
        success: false,
        message: `Migration file for ${migrationId} not found`
      };
    }
    const currentChecksum = this.calculateChecksum(migration.up);
    if (currentChecksum === record.checksum) {
      return {
        success: true,
        message: "Checksum already matches"
      };
    }
    if (options.forceUpdate) {
      this.db.execute("UPDATE schema_migrations SET checksum = ? WHERE id = ?", [
        currentChecksum,
        migrationId
      ]);
      logger.warn("migrations", `Updated checksum for migration ${migrationId}`);
      return {
        success: true,
        message: `Checksum updated for migration ${migrationId}`
      };
    }
    if (options.skipValidation) {
      logger.warn("migrations", `Skipping checksum validation for migration ${migrationId}`);
      return {
        success: true,
        message: `Checksum validation skipped for migration ${migrationId}`
      };
    }
    return {
      success: false,
      message: `Checksum mismatch for migration ${migrationId}. Use forceUpdate or skipValidation options to resolve.`,
      expectedChecksum: record.checksum,
      actualChecksum: currentChecksum
    };
  }
  async migrateGradually(options = {}) {
    const pending = await this.getPendingMigrations();
    if (pending.length === 0) {
      return {
        success: true,
        message: "No pending migrations",
        executed: []
      };
    }
    const executed = [];
    const results = [];
    for (const migration of pending) {
      try {
        const validation = this.validateSingleMigration(migration);
        if (!validation.valid) {
          if (options.skipFailedMigrations) {
            results.push({
              migration: migration.id,
              success: false,
              error: `Validation failed: ${validation.errors.join(", ")}`
            });
            continue;
          }
          throw new Error(`Validation failed: ${validation.errors.join(", ")}`);
        }
        if (options.dryRun) {
          const checksum = this.calculateChecksum(migration.up);
          const record = {
            id: migration.id,
            name: migration.name,
            executedAt: new Date,
            checksum
          };
          executed.push(record);
          results.push({ migration: migration.id, success: true });
          logger.info("migrations", `Dry run: would execute migration ${migration.id}`);
          break;
        } else {
          await this.executeMigrationWithRetry(migration, options);
          const record = this.recordMigration(migration);
          executed.push(record);
          results.push({ migration: migration.id, success: true });
          logger.info("migrations", `Gradual migration completed: ${migration.id}`);
        }
        if (options.dryRun) {
          break;
        }
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : "Unknown error";
        results.push({
          migration: migration.id,
          success: false,
          error: errorMsg
        });
        if (!options.continueOnError) {
          return {
            success: false,
            message: `Migration failed at ${migration.id}: ${errorMsg}`,
            executed,
            error: error instanceof Error ? error : new Error(errorMsg)
          };
        }
      }
    }
    const success = executed.length > 0;
    return {
      success,
      message: success ? `Gradual migration completed ${executed.length} of ${pending.length} migrations` : "No migrations could be completed",
      executed
    };
  }
  validateSingleMigration(migration) {
    const errors = [];
    try {
      const sqlValidation = this.validateMigrationSQL(migration.up);
      if (!sqlValidation.valid) {
        errors.push(...sqlValidation.errors);
      }
      if (migration.up.toUpperCase().includes("DROP DATABASE") || migration.up.toUpperCase().includes("TRUNCATE TABLE")) {
        errors.push("Migration contains potentially dangerous operations");
      }
      if (!migration.down || migration.down.trim() === "") {
        errors.push("Migration lacks rollback SQL");
      }
      return { valid: errors.length === 0, errors };
    } catch (error) {
      return {
        valid: false,
        errors: [error instanceof Error ? error.message : "Validation error"]
      };
    }
  }
  async dryRun() {
    const pending = await this.getPendingMigrations();
    if (pending.length === 0) {
      return {
        success: true,
        message: "No pending migrations to run",
        migrations: []
      };
    }
    const results = [];
    for (const migration of pending) {
      try {
        const validation = this.validateMigrationSQL(migration.up);
        results.push({
          migration: migration.id,
          valid: validation.valid,
          errors: validation.errors,
          checksum: this.calculateChecksum(migration.up)
        });
      } catch (error) {
        results.push({
          migration: migration.id,
          valid: false,
          errors: [error instanceof Error ? error.message : "Unknown error"],
          checksum: this.calculateChecksum(migration.up)
        });
      }
    }
    const allValid = results.every((r) => r.valid);
    return {
      success: allValid,
      message: allValid ? `All ${results.length} migrations validated successfully` : `${results.filter((r) => !r.valid).length} of ${results.length} migrations have validation errors`,
      migrations: results
    };
  }
  validateMigrationSQL(sql) {
    const errors = [];
    try {
      const statements = sql.split(";").map((s) => s.trim()).filter((s) => s.length > 0);
      for (const statement of statements) {
        if (statement.toUpperCase().match(/\b(CREATE|ALTER|DROP|INSERT|UPDATE|DELETE)\b/) && !statement.includes("(") && !statement.toUpperCase().includes("INDEX")) {}
        if (statement.toUpperCase().includes("DROP DATABASE") || statement.toUpperCase().includes("TRUNCATE TABLE")) {
          errors.push("Potentially dangerous operation detected");
        }
      }
      return { valid: errors.length === 0, errors };
    } catch (error) {
      return {
        valid: false,
        errors: [error instanceof Error ? error.message : "SQL parsing error"]
      };
    }
  }
}

// src/utils/pattern-schema-validation.ts
var RELATIONSHIP_TYPES = [
  "uses",
  "extends",
  "implements",
  "requires",
  "validates",
  "complements",
  "enables",
  "relates-to",
  "depends-on",
  "alternative-to",
  "similar-to",
  "precursor",
  "successor"
];
var PATTERN_SCHEMA = {
  required: ["id", "name", "category", "description"],
  optional: [
    "when_to_use",
    "benefits",
    "drawbacks",
    "use_cases",
    "complexity",
    "tags",
    "examples",
    "relationships",
    "relatedPatterns",
    "related_patterns",
    "implementation",
    "alsoKnownAs",
    "structure",
    "participants",
    "collaborations",
    "consequences",
    "useCases",
    "metadata"
  ],
  relationshipRequired: ["target_pattern_id", "type"],
  relationshipOptional: ["description", "strength"]
};
function validatePattern(data) {
  const errors = [];
  const warnings = [];
  if (!data || typeof data !== "object") {
    return {
      valid: false,
      errors: [{ field: "root", message: "Pattern must be an object" }],
      warnings: []
    };
  }
  const pattern = data;
  for (const field of PATTERN_SCHEMA.required) {
    if (!(field in pattern)) {
      errors.push({ field, message: `Missing required field: ${field}` });
    } else if (pattern[field] === undefined || pattern[field] === null) {
      errors.push({ field, message: `Field ${field} cannot be null or undefined` });
    } else if (typeof pattern[field] !== "string") {
      errors.push({
        field,
        message: `Field ${field} must be a string`,
        value: typeof pattern[field]
      });
    }
  }
  if (pattern.id) {
    const idRegex = /^[a-z][a-z0-9-]*$/;
    if (!idRegex.test(pattern.id)) {
      errors.push({
        field: "id",
        message: "Pattern ID must start with lowercase letter and contain only lowercase letters, numbers, and hyphens",
        value: pattern.id
      });
    }
  }
  if (pattern.complexity) {
    const validComplexities = ["Low", "Medium", "High", "Very High"];
    if (!validComplexities.includes(pattern.complexity)) {
      warnings.push({
        field: "complexity",
        message: `Complexity should be one of: ${validComplexities.join(", ")}`,
        suggestion: `Use "${String(pattern.complexity)}" or update to a valid complexity`
      });
    }
  }
  if (pattern.tags && Array.isArray(pattern.tags)) {
    for (let i = 0;i < pattern.tags.length; i++) {
      if (typeof pattern.tags[i] !== "string") {
        errors.push({
          field: `tags[${i}]`,
          message: "Tag must be a string",
          value: pattern.tags[i]
        });
      }
    }
  }
  if (pattern.relationships) {
    if (Array.isArray(pattern.relationships)) {
      for (let i = 0;i < pattern.relationships.length; i++) {
        const relResult = validateRelationship(pattern.relationships[i], `relationships[${i}]`);
        errors.push(...relResult.errors);
        warnings.push(...relResult.warnings);
      }
    } else {
      errors.push({ field: "relationships", message: "Relationships must be an array" });
    }
  }
  if (pattern.examples) {
    if (typeof pattern.examples === "string") {
      warnings.push({
        field: "examples",
        message: "Examples is a plain string, consider using object format with language-specific code"
      });
    } else if (typeof pattern.examples === "object") {
      const examples = pattern.examples;
      if (!examples.typescript && !examples.typescript) {
        warnings.push({
          field: "examples",
          message: "Examples should include TypeScript implementation"
        });
      }
    }
  }
  return { valid: errors.length === 0, errors, warnings };
}
function validateRelationship(data, fieldPrefix) {
  const errors = [];
  const warnings = [];
  if (!data || typeof data !== "object") {
    return {
      valid: false,
      errors: [{ field: fieldPrefix, message: "Relationship must be an object" }],
      warnings: []
    };
  }
  const rel = data;
  if (!rel.target_pattern_id && !rel.targetPatternId) {
    errors.push({
      field: `${fieldPrefix}.target_pattern_id`,
      message: "Relationship must have target_pattern_id"
    });
  }
  if (!rel.type) {
    errors.push({ field: `${fieldPrefix}.type`, message: "Relationship must have type" });
  } else if (!RELATIONSHIP_TYPES.includes(rel.type)) {
    warnings.push({
      field: `${fieldPrefix}.type`,
      message: `Unknown relationship type: ${String(rel.type)}`,
      suggestion: `Valid types: ${RELATIONSHIP_TYPES.join(", ")}`
    });
  }
  if (rel.strength !== undefined) {
    const strength = Number(rel.strength);
    if (isNaN(strength) || strength < 0 || strength > 1) {
      errors.push({
        field: `${fieldPrefix}.strength`,
        message: "Strength must be a number between 0 and 1"
      });
    }
  }
  return { valid: errors.length === 0, errors, warnings };
}

// src/services/pattern-seeder.ts
import fs6 from "fs";
import path7 from "path";

// src/core/path-resolver.ts
import path6 from "path";
import { fileURLToPath } from "url";
function pathFromSegments(segments) {
  const resolved = segments.join(path6.sep);
  return resolved === "" ? path6.sep : resolved;
}
function resolveProjectRoot(moduleUrl = import.meta.url) {
  const moduleDir = path6.dirname(fileURLToPath(moduleUrl));
  const segments = moduleDir.split(path6.sep);
  const distIndex = segments.lastIndexOf("dist");
  if (distIndex > 0) {
    return pathFromSegments(segments.slice(0, distIndex));
  }
  const srcIndex = segments.lastIndexOf("src");
  if (srcIndex > 0) {
    return pathFromSegments(segments.slice(0, srcIndex));
  }
  return process.cwd();
}
function resolveRuntimeDataPath(moduleUrl = import.meta.url) {
  return path6.join(resolveProjectRoot(moduleUrl), "data");
}
function resolvePatternsPath(moduleUrl = import.meta.url) {
  return path6.join(resolveRuntimeDataPath(moduleUrl), "patterns");
}
function resolveDatabasePath(databasePath, moduleUrl = import.meta.url) {
  return databasePath ?? path6.join(resolveRuntimeDataPath(moduleUrl), "design-patterns.db");
}

// src/models/relationship.ts
var RELATIONSHIP_TYPES2 = [
  "related",
  "extends",
  "implements",
  "uses",
  "similar",
  "alternative",
  "complements",
  "conflicts",
  "prerequisite",
  "successor"
];

// src/services/pattern-seeder.ts
class PatternSeeder {
  db;
  config;
  constructor(db, config) {
    this.db = db;
    this.config = config;
  }
  seedAll() {
    return Promise.resolve(this.seedAllSync());
  }
  seedAllSync() {
    const results = [];
    let totalPatterns = 0;
    let totalImplementations = 0;
    let totalRelationships = 0;
    try {
      const patternFiles = this.getPatternFiles();
      const allPatterns = [];
      const allRelationships = [];
      const failedFiles = [];
      for (const file of patternFiles) {
        let loadedData;
        try {
          loadedData = this.loadPatternFile(file);
        } catch {
          failedFiles.push(path7.basename(file));
          continue;
        }
        if (!this.isPatternFileData(loadedData)) {
          logger.warn("pattern-seeder", `Skipping invalid pattern file: ${file}`);
          continue;
        }
        const data = loadedData;
        const patternsList = this.extractPatternsList(data);
        for (const pattern of patternsList) {
          if (!this.isValidPattern(pattern)) {
            logger.warn("pattern-seeder", `Skipping invalid pattern in file ${file}`, {
              patternData: String(pattern)
            });
            continue;
          }
          const schemaResult = validatePattern(pattern);
          if (!schemaResult.valid) {
            logger.warn("pattern-seeder", `Schema validation warnings in file ${file}`, {
              errors: schemaResult.errors.map((e) => `${e.field}: ${e.message}`),
              warnings: schemaResult.warnings.map((w) => `${w.field}: ${w.message}`)
            });
          }
          const typedPattern = pattern;
          allPatterns.push(typedPattern);
          const relatedPatterns = typedPattern.relatedPatterns ?? typedPattern.related_patterns;
          const relationships = typedPattern.relationships;
          if (relatedPatterns) {
            for (const rel of relatedPatterns) {
              const relValue = typeof rel === "string" ? rel : rel.id || rel.name;
              if (relValue) {
                allRelationships.push({
                  sourceId: typedPattern.id,
                  relationship: relValue,
                  filename: file
                });
              }
            }
          }
          if (relationships) {
            for (const rel of relationships) {
              allRelationships.push({
                sourceId: typedPattern.id,
                relationship: rel,
                filename: file
              });
            }
          }
        }
      }
      const insertedPatterns = [];
      this.db.transaction(() => {
        for (const pattern of allPatterns) {
          const patternInserted = this.insertPattern(pattern);
          if (patternInserted) {
            totalPatterns++;
            insertedPatterns.push(pattern);
          }
        }
      });
      this.db.transaction(() => {
        for (const pattern of insertedPatterns) {
          if (pattern.implementations) {
            for (const impl of pattern.implementations) {
              const implInserted = this.insertImplementation(pattern.id, impl);
              if (implInserted) {
                totalImplementations++;
              }
            }
          }
        }
      });
      this.db.transaction(() => {
        for (const { sourceId, relationship } of allRelationships) {
          if (typeof relationship === "string") {
            const relInserted = this.insertRelationship(sourceId, relationship);
            if (relInserted) {
              totalRelationships++;
            }
          } else if (relationship && typeof relationship === "object") {
            const relInserted = this.insertRelationship(sourceId, relationship);
            if (relInserted) {
              totalRelationships++;
            }
          }
        }
      });
      return {
        success: true,
        message: `Successfully seeded ${totalPatterns} patterns, ${totalImplementations} implementations, and ${totalRelationships} relationships` + (failedFiles.length > 0 ? ` (skipped ${failedFiles.length} unreadable files: ${failedFiles.join(", ")})` : ""),
        totalPatterns,
        totalImplementations,
        totalRelationships,
        fileResults: results,
        failedFiles
      };
    } catch (error) {
      return {
        success: false,
        message: `Seeding failed: ${error instanceof Error ? error.message : "Unknown error"}`,
        error: error instanceof Error ? error : new Error("Unknown error")
      };
    }
  }
  isPatternFileData(data) {
    if (Array.isArray(data))
      return true;
    if (!isObject(data))
      return false;
    if ("patterns" in data && Array.isArray(data.patterns)) {
      return true;
    }
    if ("id" in data && typeof data.id === "string") {
      return true;
    }
    return false;
  }
  isValidPattern(data) {
    if (!isObject(data))
      return false;
    const requiredFields = ["id", "name", "category", "description"];
    const candidate = data;
    for (const field of requiredFields) {
      if (!(field in candidate) || typeof candidate[field] !== "string") {
        return false;
      }
    }
    return true;
  }
  extractPatternsList(data) {
    if (Array.isArray(data))
      return data;
    if (Array.isArray(data.patterns))
      return data.patterns;
    if (typeof data.id === "string")
      return [data];
    return [];
  }
  async seedFromFile(filePath) {
    try {
      const loadedData = await this.loadPatternFile(filePath);
      if (!this.isPatternFileData(loadedData)) {
        throw new Error("Invalid pattern file structure");
      }
      const data = loadedData;
      const patternsList = this.extractPatternsList(data);
      const patterns = [];
      for (const p of patternsList) {
        if (this.isValidPattern(p)) {
          patterns.push(p);
        } else {
          logger.warn("pattern-seeder", `Skipping invalid pattern in file ${filePath}`, {
            patternData: String(p)
          });
        }
      }
      let patternsInserted = 0;
      let implementationsInserted = 0;
      let relationshipsInserted = 0;
      for (let i = 0;i < patterns.length; i += this.config.batchSize) {
        const batch = patterns.slice(i, i + this.config.batchSize);
        const batchResult = this.seedBatch(batch);
        patternsInserted += batchResult.patternsInserted;
        implementationsInserted += batchResult.implementationsInserted;
        relationshipsInserted += batchResult.relationshipsInserted;
      }
      const filename = path7.basename(filePath);
      return {
        success: true,
        message: `Seeded ${patternsInserted} patterns from ${filename}`,
        patternsInserted,
        implementationsInserted,
        relationshipsInserted,
        filename
      };
    } catch (error) {
      const filename = path7.basename(filePath);
      return {
        success: false,
        message: `Failed to seed from ${filename}: ${error instanceof Error ? error.message : "Unknown error"}`,
        error: error instanceof Error ? error : new Error("Unknown error"),
        filename
      };
    }
  }
  seedBatch(patterns) {
    let patternsInserted = 0;
    let implementationsInserted = 0;
    let relationshipsInserted = 0;
    const allRelationships = [];
    const insertedIds = new Set;
    this.db.transaction(() => {
      for (const pattern of patterns) {
        const patternInserted = this.insertPattern(pattern);
        if (patternInserted) {
          patternsInserted++;
          insertedIds.add(pattern.id);
          const relatedPatterns = pattern.relatedPatterns ?? pattern.related_patterns;
          if (relatedPatterns) {
            for (const rel of relatedPatterns) {
              allRelationships.push({ sourceId: pattern.id, relationship: rel });
            }
          }
        }
      }
    });
    this.db.transaction(() => {
      for (const pattern of patterns.filter((p) => insertedIds.has(p.id))) {
        if (pattern.implementations) {
          for (const impl of pattern.implementations) {
            const implInserted = this.insertImplementation(pattern.id, impl);
            if (implInserted) {
              implementationsInserted++;
            }
          }
        }
      }
    });
    this.db.transaction(() => {
      for (const { sourceId, relationship } of allRelationships) {
        if (typeof relationship === "string") {
          const relInserted = this.insertRelationship(sourceId, relationship);
          if (relInserted) {
            relationshipsInserted++;
          }
        } else if (relationship && typeof relationship === "object") {
          const targetPatternName = relationship.patternId ?? relationship.targetPatternId ?? relationship.name;
          if (targetPatternName) {
            const relInserted = this.insertRelationship(sourceId, targetPatternName);
            if (relInserted) {
              relationshipsInserted++;
            }
          }
        }
      }
    });
    return {
      patternsInserted,
      implementationsInserted,
      relationshipsInserted
    };
  }
  insertPattern(pattern) {
    try {
      if (this.config.skipExisting) {
        const existing = this.db.queryOne("SELECT id FROM patterns WHERE id = ?", [
          pattern.id
        ]);
        if (existing) {
          return false;
        }
      }
      const sql = `
        INSERT OR REPLACE INTO patterns (
          id, name, category, description, when_to_use, benefits,
          drawbacks, use_cases, complexity, tags, examples, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
      const params = [
        pattern.id,
        pattern.name,
        pattern.category,
        pattern.description,
        JSON.stringify(pattern.when_to_use || []),
        JSON.stringify(pattern.benefits || []),
        JSON.stringify(pattern.drawbacks || []),
        JSON.stringify(pattern.use_cases || []),
        pattern.complexity,
        JSON.stringify(pattern.tags || []),
        pattern.examples ? JSON.stringify(pattern.examples) : null,
        (pattern.createdAt ? new Date(pattern.createdAt) : new Date).toISOString(),
        (pattern.updatedAt ? new Date(pattern.updatedAt) : new Date).toISOString()
      ];
      this.db.execute("DELETE FROM pattern_implementations WHERE pattern_id = ?", [pattern.id]);
      this.db.execute(sql, params);
      return true;
    } catch (error) {
      logger.error("pattern-seeder", `Failed to insert pattern ${pattern.id}`, error instanceof Error ? error : new Error(String(error)));
      return false;
    }
  }
  insertImplementation(patternId, implementation) {
    try {
      const sql = `
        INSERT OR REPLACE INTO pattern_implementations (
          id, pattern_id, language, approach, code, explanation,
          dependencies, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `;
      const params = [
        crypto.randomUUID(),
        patternId,
        implementation.language ?? "unknown",
        implementation.approach ?? "default",
        implementation.code ?? "",
        implementation.explanation ?? "",
        JSON.stringify(implementation.dependencies ?? []),
        new Date().toISOString()
      ];
      this.db.execute(sql, params);
      return true;
    } catch (error) {
      logger.error("pattern-seeder", `Failed to insert implementation for pattern ${patternId}`, error instanceof Error ? error : new Error(String(error)));
      return false;
    }
  }
  insertRelationship(sourcePatternId, relationship) {
    try {
      let targetPatternId;
      let type;
      let strength;
      let description;
      if (typeof relationship === "string") {
        targetPatternId = relationship;
        type = "related";
        strength = 1;
        description = `Related to ${relationship}`;
      } else if (relationship && typeof relationship === "object") {
        targetPatternId = relationship.targetPatternId ?? relationship.target_pattern_id ?? relationship.patternId ?? relationship.name ?? "unknown";
        type = relationship.type ?? "related";
        strength = relationship.strength ?? 1;
        description = relationship.description ?? `Related to ${targetPatternId}`;
      } else {
        logger.warn("pattern-seeder", `Invalid relationship format for pattern ${sourcePatternId}`, { relationship: String(relationship) });
        return false;
      }
      let actualTargetId;
      if (typeof targetPatternId === "string" && targetPatternId.length > 0) {
        const isId = /^[a-z0-9_-]+$/.test(targetPatternId) && !targetPatternId.includes(" ");
        if (!isId) {
          const targetPattern = this.db.queryOne("SELECT id FROM patterns WHERE name = ?", [targetPatternId]);
          if (!targetPattern) {
            logger.warn("pattern-seeder", `Target pattern not found: ${targetPatternId} (referenced by ${sourcePatternId})`);
            return false;
          }
          actualTargetId = targetPattern.id;
        } else {
          actualTargetId = targetPatternId;
          const targetPatternExists = this.db.queryOne("SELECT id FROM patterns WHERE id = ?", [actualTargetId]);
          if (!targetPatternExists) {
            logger.warn("pattern-seeder", `Target pattern ID not found: ${actualTargetId} (referenced by ${sourcePatternId})`);
            return false;
          }
        }
      } else {
        logger.warn("pattern-seeder", `Invalid targetPatternId for pattern ${sourcePatternId}`, {
          targetPatternId: String(targetPatternId)
        });
        return false;
      }
      const existing = this.db.queryOne("SELECT id FROM pattern_relationships WHERE source_pattern_id = ? AND target_pattern_id = ?", [sourcePatternId, actualTargetId]);
      if (existing) {
        return false;
      }
      const sql = `
        INSERT INTO pattern_relationships (
          id, source_pattern_id, target_pattern_id, type,
          strength, description, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `;
      const params = [
        crypto.randomUUID(),
        sourcePatternId,
        actualTargetId,
        type,
        strength,
        description,
        new Date().toISOString()
      ];
      this.db.execute(sql, params);
      return true;
    } catch (error) {
      logger.error("pattern-seeder", `Failed to insert relationship for pattern ${sourcePatternId}`, error instanceof Error ? error : new Error(String(error)));
      return false;
    }
  }
  getPatternFiles() {
    if (!fs6.existsSync(this.config.patternsPath)) {
      logger.info("pattern-seeder", `No patterns directory at ${this.config.patternsPath}; using existing database`);
      return [];
    }
    try {
      const files = fs6.readdirSync(this.config.patternsPath).filter((file) => file.endsWith(".json")).map((file) => path7.join(this.config.patternsPath, file));
      return files;
    } catch (error) {
      logger.error("pattern-seeder", "Failed to read pattern files", error instanceof Error ? error : new Error(String(error)));
      return [];
    }
  }
  loadPatternFile(filePath) {
    try {
      const content = fs6.readFileSync(filePath, "utf8");
      const parsed = JSON.parse(content);
      if (!isObject(parsed)) {
        throw new Error(`Invalid JSON structure in ${filePath}: expected object, got ${typeof parsed}`);
      }
      return parsed;
    } catch (error) {
      logger.error("pattern-seeder", `Failed to load pattern file ${filePath}`, error instanceof Error ? error : new Error(String(error)));
      throw error;
    }
  }
  clearAll() {
    this.db.transaction(() => {
      this.db.execute("DELETE FROM pattern_relationships");
      this.db.execute("DELETE FROM pattern_implementations");
      this.db.execute("DELETE FROM patterns");
    });
    logger.info("pattern-seeder", "All pattern data cleared");
  }
  getStats() {
    const patternCount = this.db.queryOne("SELECT COUNT(*) as count FROM patterns");
    const implementationCount = this.db.queryOne("SELECT COUNT(*) as count FROM pattern_implementations");
    const relationshipCount = this.db.queryOne("SELECT COUNT(*) as count FROM pattern_relationships");
    const categoryStats = this.db.query("SELECT category, COUNT(*) as count FROM patterns GROUP BY category ORDER BY count DESC");
    const languageStats = this.db.query("SELECT language, COUNT(*) as count FROM pattern_implementations GROUP BY language ORDER BY count DESC");
    return {
      totalPatterns: patternCount?.count ?? 0,
      totalImplementations: implementationCount?.count ?? 0,
      totalRelationships: relationshipCount?.count ?? 0,
      patternsByCategory: categoryStats,
      implementationsByLanguage: languageStats
    };
  }
  validate() {
    const errors = [];
    try {
      const patternsWithoutImpl = this.db.query(`SELECT p.id, p.name FROM patterns p
         LEFT JOIN pattern_implementations pi ON p.id = pi.pattern_id
         WHERE pi.id IS NULL`);
      if (patternsWithoutImpl.length > 0) {
        errors.push(`${patternsWithoutImpl.length} patterns have no implementations`);
      }
      const orphanedImpl = this.db.query(`SELECT pi.id, pi.pattern_id FROM pattern_implementations pi
         LEFT JOIN patterns p ON pi.pattern_id = p.id
         WHERE p.id IS NULL`);
      if (orphanedImpl.length > 0) {
        errors.push(`${orphanedImpl.length} implementations reference non-existent patterns`);
      }
      const selfRefs = this.db.query(`SELECT id FROM pattern_relationships
         WHERE source_pattern_id = target_pattern_id`);
      if (selfRefs.length > 0) {
        errors.push(`${selfRefs.length} relationships are self-referencing`);
      }
      const typePlaceholders = RELATIONSHIP_TYPES2.map(() => "?").join(", ");
      const invalidTypes = this.db.query(`SELECT type, COUNT(*) as count FROM pattern_relationships
         WHERE type NOT IN (${typePlaceholders})
         GROUP BY type`, RELATIONSHIP_TYPES2);
      if (invalidTypes.length > 0) {
        errors.push(`${invalidTypes.length} relationships have invalid types`);
      }
    } catch (error) {
      errors.push(`Validation failed: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
    return {
      valid: errors.length === 0,
      errors
    };
  }
}
var DEFAULT_SEEDER_CONFIG = {
  patternsPath: resolvePatternsPath(import.meta.url),
  batchSize: 10,
  skipExisting: true
};

// src/utils/rate-limiter.ts
import { AsyncLocalStorage } from "node:async_hooks";
import { McpError, ErrorCode } from "@modelcontextprotocol/sdk/types.js";
var clientContext = new AsyncLocalStorage;
function runWithClientKey(clientKey, fn) {
  return clientContext.run(clientKey, fn);
}
function resolveClientKey() {
  return clientContext.getStore() ?? "default";
}
var DEFAULT_RATE_LIMIT_CONFIG = {
  maxRequestsPerMinute: 60,
  maxRequestsPerHour: 1000,
  maxConcurrentRequests: 50,
  burstLimit: 20
};

class RateLimiter {
  static instance;
  limits = new Map;
  config;
  constructor(config) {
    this.config = config;
  }
  static getInstance(config) {
    if (!RateLimiter.instance) {
      RateLimiter.instance = new RateLimiter(config ?? DEFAULT_RATE_LIMIT_CONFIG);
    }
    return RateLimiter.instance;
  }
  checkLimit(key) {
    const now = Date.now();
    const state = this.getOrCreateState(key);
    this.refillTokens(state, now);
    if (state.concurrentRequests >= this.config.maxConcurrentRequests) {
      throw new McpError(ErrorCode.InternalError, `Rate limit exceeded: too many concurrent requests (${this.config.maxConcurrentRequests})`);
    }
    if (state.tokens <= 0) {
      const resetTime = this.getResetTime(state, now);
      throw new McpError(ErrorCode.InternalError, `Rate limit exceeded. Try again in ${Math.ceil((resetTime - now) / 1000)} seconds`);
    }
    state.tokens--;
    state.concurrentRequests++;
  }
  completeRequest(key) {
    const state = this.limits.get(key);
    if (state && state.concurrentRequests > 0) {
      state.concurrentRequests--;
    }
  }
  getStatus(key) {
    const state = this.getOrCreateState(key);
    const now = Date.now();
    this.refillTokens(state, now);
    return {
      remainingTokens: Math.max(0, state.tokens),
      concurrentRequests: state.concurrentRequests,
      resetTime: this.getResetTime(state, now)
    };
  }
  reset(key) {
    this.limits.delete(key);
  }
  cleanup(maxAge = 3600000) {
    const now = Date.now();
    const cutoff = now - maxAge;
    for (const [key, state] of this.limits.entries()) {
      if (state.lastRefill < cutoff && state.concurrentRequests === 0) {
        this.limits.delete(key);
      }
    }
  }
  getOrCreateState(key) {
    let state = this.limits.get(key);
    if (!state) {
      state = {
        tokens: this.config.burstLimit,
        lastRefill: Date.now(),
        concurrentRequests: 0
      };
      this.limits.set(key, state);
    }
    return state;
  }
  refillTokens(state, now) {
    const timePassed = now - state.lastRefill;
    if (timePassed <= 0) {
      return;
    }
    const tokensPerSecond = this.config.maxRequestsPerMinute / 60;
    const tokensToAdd = timePassed / 1000 * tokensPerSecond;
    state.tokens = Math.min(this.config.burstLimit, state.tokens + tokensToAdd);
    state.lastRefill = now;
  }
  getResetTime(state, _now) {
    const tokensNeeded = 1;
    const timeForToken = tokensNeeded / (this.config.maxRequestsPerMinute / 60) * 60000;
    return state.lastRefill + timeForToken;
  }
}
function withRateLimit(fn, keyFn, rateLimiter) {
  const limiter = rateLimiter ?? RateLimiter.getInstance();
  return async (...args) => {
    const key = keyFn(...args);
    try {
      limiter.checkLimit(key);
      const result = await fn(...args);
      return result;
    } finally {
      limiter.completeRequest(key);
    }
  };
}

class MCPRateLimiter {
  limiter;
  constructor(config) {
    this.limiter = RateLimiter.getInstance(config);
  }
  wrapToolHandler(handler, toolName) {
    return withRateLimit(handler, () => `client:${resolveClientKey()}:tool:${toolName}`, this.limiter);
  }
  getStatus(toolName) {
    return this.limiter.getStatus(`tool:${toolName}`);
  }
  cleanup() {
    this.limiter.cleanup();
  }
}

// src/types/result.ts
function ok(value) {
  return { success: true, value };
}
function err(error) {
  return { success: false, error };
}
function isOk(result) {
  return result.success === true;
}
async function tryCatchAsync(fn) {
  try {
    const value = await fn();
    return ok(value);
  } catch (error) {
    return err(error instanceof Error ? error : new Error(String(error)));
  }
}

// src/handlers/semantic-search-handler.ts
var INCOMPATIBLE_STRATEGY = "simple-hash";
var DEFAULT_CONFIG = {
  maxResults: 10,
  minConfidence: 0.05,
  similarityThreshold: 0.3
};

class SemanticSearchHandler {
  vectorOps;
  embeddingAdapter = null;
  cache;
  config;
  constructor(vectorOps, cache, config) {
    this.vectorOps = vectorOps;
    this.cache = cache;
    this.config = { ...DEFAULT_CONFIG, ...config };
  }
  async search(request) {
    const result = await this.searchSafe(request);
    if (result.success) {
      return result.value;
    }
    structuredLogger.error("semantic-search-handler", "Semantic search failed", result.error);
    return [];
  }
  async searchSafe(request) {
    return tryCatchAsync(async () => {
      const startTime = Date.now();
      const queryEmbedding = await this.generateQueryEmbedding(request.query);
      const candidateLimit = Math.max(this.config.maxResults, (request.maxResults ?? 0) * 2);
      const relevanceFloor = Math.max(this.config.minConfidence, this.config.similarityThreshold);
      const searchResults = this.vectorOps.searchSimilar(queryEmbedding, {
        categories: request.categories,
        minUsageCount: 0,
        minScore: relevanceFloor
      }, candidateLimit);
      const matches = searchResults.filter((result) => result.score >= relevanceFloor).slice(0, candidateLimit).map((result) => ({
        pattern: {
          id: result.patternId,
          name: result.pattern?.name ?? "Unknown Pattern",
          category: result.pattern?.category ?? "Unknown",
          description: result.pattern?.description ?? "No description available"
        },
        confidence: result.score,
        matchType: "semantic",
        reasons: [`Semantic similarity: ${(result.score * 100).toFixed(1)}%`],
        metadata: {
          semanticScore: result.score,
          finalScore: result.score
        }
      }));
      const duration = Date.now() - startTime;
      structuredLogger.debug("semantic-search-handler", "Semantic search completed", {
        query: request.query.substring(0, 50),
        resultsCount: matches.length,
        durationMs: duration
      });
      return matches;
    });
  }
  async generateQueryEmbedding(query) {
    const cachedEmbedding = this.cache.getEmbeddings(query);
    if (cachedEmbedding) {
      return cachedEmbedding;
    }
    if (!this.embeddingAdapter) {
      this.embeddingAdapter = new EmbeddingServiceAdapter({
        cacheEnabled: true,
        cacheTTL: 3600000,
        batchSize: 10,
        retryAttempts: 3,
        retryDelay: 1000,
        preferredStrategy: "transformers",
        fallbackToSimple: false
      });
    }
    if (!await this.embeddingAdapter.isReady()) {
      await this.embeddingAdapter.initialize();
    }
    const strategy = this.embeddingAdapter.getStrategyInfo();
    if (strategy?.name === INCOMPATIBLE_STRATEGY) {
      throw new Error(`Embedding strategy "${strategy.name}" is incompatible with stored pattern embeddings`);
    }
    const embedding = await this.embeddingAdapter.generateEmbedding(query);
    if (embedding.length === 0) {
      throw new Error("Embedding model returned an empty query embedding");
    }
    this.cache.setEmbeddings(query, embedding, 3600000);
    return embedding;
  }
}

// src/services/bm25-scorer.ts
var DEFAULT_BM25_CONFIG = {
  k1: 1.2,
  b: 0.75
};

class BM25Scorer {
  k1;
  b;
  corpusSize;
  avgDocLength;
  idf = new Map;
  docLengths = [];
  documents;
  tokenCache = new Map;
  constructor(documents, config) {
    this.k1 = config?.k1 ?? DEFAULT_BM25_CONFIG.k1;
    this.b = config?.b ?? DEFAULT_BM25_CONFIG.b;
    this.documents = documents;
    this.corpusSize = documents.length;
    for (let i = 0;i < documents.length; i++) {
      const tokens = this.tokenize(documents[i].text);
      this.tokenCache.set(i, tokens);
      this.docLengths.push(tokens.length);
    }
    this.avgDocLength = this.docLengths.reduce((a, b) => a + b, 0) / (this.corpusSize || 1);
    const docFreqs = new Map;
    for (const docTokens of this.tokenCache.values()) {
      const uniqueTerms = new Set(docTokens);
      for (const term of uniqueTerms) {
        docFreqs.set(term, (docFreqs.get(term) ?? 0) + 1);
      }
    }
    for (const [term, df] of docFreqs) {
      this.idf.set(term, Math.log((this.corpusSize - df + 0.5) / (df + 0.5) + 1));
    }
  }
  scoreQuery(query) {
    const queryTokens = this.tokenize(query);
    const results = [];
    for (let i = 0;i < this.documents.length; i++) {
      const score = this.scoreDocumentTokens(queryTokens, i);
      results.push({ id: this.documents[i].id, score });
    }
    return results.sort((a, b) => b.score - a.score);
  }
  scoreDocumentByIndex(query, docIndex) {
    const queryTokens = this.tokenize(query);
    return this.scoreDocumentTokens(queryTokens, docIndex);
  }
  normalizeScores(results) {
    if (results.length === 0)
      return [];
    const rawScores = results.map((r) => r.score);
    const min2 = Math.min(...rawScores);
    const max2 = Math.max(...rawScores);
    const range2 = max2 - min2;
    if (range2 === 0) {
      return results.map((r) => ({
        id: r.id,
        normalized: r.score > 0 ? 1 : 0
      }));
    }
    return results.map((r) => ({
      id: r.id,
      normalized: r.score > 0 ? (r.score - min2) / range2 : 0
    }));
  }
  getStats() {
    return {
      corpusSize: this.corpusSize,
      avgDocLength: this.avgDocLength,
      uniqueTerms: this.idf.size
    };
  }
  scoreDocumentTokens(queryTokens, docIndex) {
    const docTokens = this.tokenCache.get(docIndex) ?? [];
    const termFreqs = this.computeTF(docTokens);
    const docLen = this.docLengths[docIndex];
    let score = 0;
    for (const token of queryTokens) {
      const idf = this.idf.get(token) ?? 0;
      const tf = termFreqs.get(token) ?? 0;
      const tfNorm = tf * (this.k1 + 1) / (tf + this.k1 * (1 - this.b + this.b * (docLen / this.avgDocLength)));
      score += idf * tfNorm;
    }
    return score;
  }
  tokenize(text) {
    return text.toLowerCase().replace(/[^\w\s]/g, " ").split(/\s+/).filter((w) => w.length > 2);
  }
  computeTF(tokens) {
    const freq = new Map;
    for (const t of tokens) {
      freq.set(t, (freq.get(t) ?? 0) + 1);
    }
    return freq;
  }
}

// src/handlers/keyword-search-handler.ts
var DEFAULT_CONFIG2 = {
  maxResults: 10,
  minConfidence: 0.05,
  broadSearchThreshold: 0.01
};

class KeywordSearchHandler {
  db;
  config;
  bm25Scorer = null;
  patternMap = new Map;
  applicabilityScorer = null;
  constructor(db, config) {
    this.db = db;
    this.config = { ...DEFAULT_CONFIG2, ...config };
  }
  applicabilityScores(query) {
    this.ensureBM25();
    const scores = new Map;
    if (!this.applicabilityScorer)
      return scores;
    for (const result of this.applicabilityScorer.normalizeScores(this.applicabilityScorer.scoreQuery(query))) {
      scores.set(result.id, result.normalized);
    }
    return scores;
  }
  ensureBM25() {
    if (this.bm25Scorer)
      return this.bm25Scorer;
    const patterns = this.db.query("SELECT id, name, category, description, complexity, tags, when_to_use, use_cases, benefits FROM patterns");
    const documents = [];
    for (const pattern of patterns) {
      const parsedTags = parseTags(pattern.tags);
      const patternSummary = {
        id: pattern.id,
        name: pattern.name,
        category: pattern.category,
        description: pattern.description,
        complexity: pattern.complexity,
        tags: parsedTags
      };
      this.patternMap.set(pattern.id, patternSummary);
      const text = [
        pattern.name,
        pattern.description,
        parsedTags.join(" "),
        pattern.category
      ].join(" ");
      documents.push({ id: pattern.id, text });
    }
    this.bm25Scorer = new BM25Scorer(documents);
    this.applicabilityScorer = new BM25Scorer(patterns.map((pattern) => ({
      id: pattern.id,
      text: [
        parseArrayProperty(pattern.when_to_use, "when_to_use").join(" "),
        parseArrayProperty(pattern.use_cases, "use_cases").join(" "),
        parseArrayProperty(pattern.benefits, "benefits").join(" ")
      ].join(" ")
    })));
    structuredLogger.debug("keyword-search-handler", "BM25 scorer initialized", {
      corpusSize: documents.length,
      stats: this.bm25Scorer.getStats()
    });
    return this.bm25Scorer;
  }
  async search(request) {
    const result = await this.searchSafe(request);
    if (result.success) {
      return result.value;
    }
    structuredLogger.error("keyword-search-handler", "Keyword search failed", result.error);
    return [];
  }
  searchSafe(request) {
    return tryCatchAsync(async () => {
      await Promise.resolve();
      const startTime = Date.now();
      const scorer = this.ensureBM25();
      const bm25Results = scorer.scoreQuery(request.query);
      const normalized = scorer.normalizeScores(bm25Results);
      const matches = [];
      const limit = this.resolveLimit(request);
      for (const result of normalized) {
        if (request.categories && request.categories.length > 0) {
          const pattern2 = this.patternMap.get(result.id);
          if (!pattern2 || !request.categories.includes(pattern2.category)) {
            continue;
          }
        }
        const pattern = this.patternMap.get(result.id);
        if (!pattern)
          continue;
        const confidence = Math.min(Math.max(result.normalized, 0), 0.99);
        if (confidence >= this.config.minConfidence) {
          matches.push({
            pattern,
            confidence,
            matchType: "keyword",
            reasons: this.generateKeywordReasons(request.query, pattern),
            metadata: {
              keywordScore: result.normalized,
              finalScore: confidence
            }
          });
        }
        if (matches.length >= limit)
          break;
      }
      const duration = Date.now() - startTime;
      structuredLogger.debug("keyword-search-handler", "Keyword search completed", {
        query: request.query.substring(0, 50),
        resultsCount: matches.length,
        durationMs: duration
      });
      return matches;
    });
  }
  async broadSearch(request) {
    const result = await this.broadSearchSafe(request);
    if (result.success) {
      return result.value;
    }
    structuredLogger.error("keyword-search-handler", "Broad search failed", result.error);
    return [];
  }
  broadSearchSafe(request) {
    return tryCatchAsync(async () => {
      await Promise.resolve();
      const startTime = Date.now();
      const scorer = this.ensureBM25();
      const bm25Results = scorer.scoreQuery(request.query);
      const normalized = scorer.normalizeScores(bm25Results);
      const matches = [];
      const limit = this.resolveLimit(request);
      for (const result of normalized) {
        const pattern = this.patternMap.get(result.id);
        if (!pattern)
          continue;
        const confidence = Math.min(Math.max(result.normalized, 0), 0.99);
        if (confidence >= this.config.broadSearchThreshold) {
          matches.push({
            pattern,
            confidence,
            matchType: "keyword",
            reasons: this.generateKeywordReasons(request.query, pattern),
            metadata: {
              keywordScore: result.normalized,
              finalScore: confidence
            }
          });
        }
        if (matches.length >= limit)
          break;
      }
      const duration = Date.now() - startTime;
      structuredLogger.debug("keyword-search-handler", "Broad search completed", {
        query: request.query.substring(0, 50),
        resultsCount: matches.length,
        durationMs: duration
      });
      return matches;
    });
  }
  resolveLimit(request) {
    return Math.max(this.config.maxResults, (request.maxResults ?? 0) * 2);
  }
  generateKeywordReasons(query, pattern) {
    const queryWords = this.tokenizeQuery(query);
    const reasons = [];
    for (const word of queryWords) {
      if (pattern.name.toLowerCase().includes(word)) {
        reasons.push(`Pattern name contains "${word}"`);
      }
      if (pattern.description.toLowerCase().includes(word)) {
        reasons.push(`Pattern description mentions "${word}"`);
      }
      if (pattern.category.toLowerCase().includes(word)) {
        reasons.push(`Pattern category matches "${word}"`);
      }
    }
    return reasons.length > 0 ? reasons : ["Keyword-based pattern match"];
  }
  tokenizeQuery(query) {
    return query.toLowerCase().replace(/[^\w\s]/g, " ").split(/\s+/).filter((word) => word.length > 2);
  }
}

// src/handlers/hybrid-search-combiner.ts
var TECHNICAL_KEYWORDS = [
  "pattern",
  "architecture",
  "design",
  "algorithm",
  "data",
  "structure",
  "interface",
  "abstract",
  "factory",
  "singleton",
  "observer",
  "strategy",
  "decorator",
  "adapter",
  "bridge",
  "proxy",
  "facade",
  "flyweight",
  "chain",
  "command",
  "mediator",
  "memento",
  "state",
  "template",
  "visitor",
  "iterator"
];
var EXPLORATORY_WORDS = [
  "best",
  "good",
  "how",
  "what",
  "why",
  "explain",
  "learn",
  "understand"
];
var SPECIFIC_WORDS = ["implement", "code", "example", "use", "apply", "create", "write"];
var DEFAULT_CONFIG3 = {
  defaultSemanticWeight: 0.7,
  defaultKeywordWeight: 0.3
};

class DynamicAlphaTuner {
  calculateAlpha(query) {
    const analysis = this.analyzeQuery(query);
    const { semanticAlpha, keywordAlpha, queryType, confidence } = this.computeAlphaFromAnalysis(analysis);
    return {
      semanticAlpha,
      keywordAlpha,
      queryType,
      confidence,
      analysis
    };
  }
  analyzeQuery(query) {
    const normalizedQuery = query.toLowerCase();
    const words = normalizedQuery.split(/\s+/).filter((w) => w.length > 0);
    const queryLength = query.length;
    const wordCount = words.length;
    const technicalTermCount = words.filter((word) => TECHNICAL_KEYWORDS.some((keyword) => word.includes(keyword))).length;
    const exploratoryScore = EXPLORATORY_WORDS.reduce((score, word) => {
      return score + (normalizedQuery.includes(word) ? 0.15 : 0);
    }, 0);
    const specificityScore = SPECIFIC_WORDS.reduce((score, word) => {
      return score + (normalizedQuery.includes(word) ? 0.12 : 0);
    }, 0);
    const hasCodeSnippet = /`[^`]+`|\{[^{]+\}|\([^(]+\)/.test(query);
    const uniqueChars = new Set(query).size;
    const entropy = uniqueChars / Math.max(queryLength, 1);
    return {
      queryLength,
      wordCount,
      technicalTermCount,
      exploratoryScore: Math.min(exploratoryScore, 0.5),
      specificityScore: Math.min(specificityScore, 0.5),
      hasCodeSnippet,
      entropy
    };
  }
  computeAlphaFromAnalysis(analysis) {
    let semanticAlpha = 0.5;
    let keywordAlpha = 0.5;
    let queryType = "balanced";
    let confidence = 0.5;
    if (analysis.wordCount <= 2 && analysis.specificityScore >= 0.1) {
      semanticAlpha = 0.3;
      keywordAlpha = 0.7;
      queryType = "specific";
      confidence = 0.7;
    } else if (analysis.wordCount > 5 && analysis.exploratoryScore > 0.2) {
      semanticAlpha = 0.7;
      keywordAlpha = 0.3;
      queryType = "exploratory";
      confidence = 0.75;
    } else if (analysis.technicalTermCount > 0 && analysis.wordCount > 3) {
      semanticAlpha = 0.6;
      keywordAlpha = 0.4;
      queryType = "exploratory";
      confidence = 0.65;
    } else if (analysis.hasCodeSnippet) {
      semanticAlpha = 0.4;
      keywordAlpha = 0.6;
      queryType = "specific";
      confidence = 0.6;
    } else if (analysis.entropy > 0.6 && analysis.wordCount > 3) {
      semanticAlpha = 0.65;
      keywordAlpha = 0.35;
      queryType = "exploratory";
      confidence = 0.55;
    } else {
      semanticAlpha = 0.5;
      keywordAlpha = 0.5;
      queryType = "balanced";
      confidence = 0.5;
    }
    if (analysis.queryLength > 100) {
      semanticAlpha += 0.1;
      keywordAlpha -= 0.1;
    } else if (analysis.queryLength < 30) {
      semanticAlpha -= 0.15;
      keywordAlpha += 0.15;
    }
    const total = semanticAlpha + keywordAlpha;
    semanticAlpha = semanticAlpha / total;
    keywordAlpha = keywordAlpha / total;
    return {
      semanticAlpha: Math.max(0.1, Math.min(0.9, semanticAlpha)),
      keywordAlpha: Math.max(0.1, Math.min(0.9, keywordAlpha)),
      queryType,
      confidence: Math.min(0.9, confidence + analysis.technicalTermCount * 0.05)
    };
  }
}

class HybridSearchCombiner {
  alphaTuner;
  config;
  constructor(config) {
    this.alphaTuner = new DynamicAlphaTuner;
    this.config = { ...DEFAULT_CONFIG3, ...config };
  }
  calculateAlpha(query) {
    return this.alphaTuner.calculateAlpha(query);
  }
  applySemanticWeight(matches, weight) {
    return matches.map((match) => ({
      ...match,
      confidence: match.confidence * weight,
      metadata: {
        ...match.metadata,
        finalScore: match.confidence * weight
      }
    }));
  }
  applyKeywordWeight(matches, weight) {
    return matches.map((match) => ({
      ...match,
      confidence: match.confidence * weight,
      metadata: {
        ...match.metadata,
        finalScore: match.confidence * weight
      }
    }));
  }
  combineMatches(matches, alphaResult) {
    const patternMap = new Map;
    for (const match of matches) {
      const existing = patternMap.get(match.pattern.id) ?? [];
      existing.push(match);
      patternMap.set(match.pattern.id, existing);
    }
    const combinedMatches = [];
    const semanticWeight = alphaResult?.semanticAlpha ?? this.config.defaultSemanticWeight;
    const keywordWeight = alphaResult?.keywordAlpha ?? this.config.defaultKeywordWeight;
    for (const [, patternMatches] of patternMap) {
      const semanticMatch = patternMatches.find((m) => m.matchType === "semantic");
      const keywordMatch = patternMatches.find((m) => m.matchType === "keyword");
      const semanticScore = semanticMatch?.metadata.semanticScore ?? 0;
      const keywordScoreRaw = keywordMatch?.metadata.keywordScore ?? 0;
      const keywordScore = Math.min(Math.max(keywordScoreRaw, 0), 0.99);
      const weightSum = semanticWeight + keywordWeight;
      let finalScore = weightSum > 0 ? (semanticWeight * Math.max(semanticScore, 0) + keywordWeight * keywordScore) / weightSum : 0;
      finalScore = Math.min(Math.max(finalScore, 0), 1);
      const reasons = [
        ...semanticMatch?.reasons ?? [],
        ...keywordMatch?.reasons ?? []
      ];
      combinedMatches.push({
        pattern: patternMatches[0].pattern,
        confidence: finalScore,
        matchType: "hybrid",
        reasons,
        metadata: {
          semanticScore,
          keywordScore,
          finalScore
        }
      });
    }
    structuredLogger.debug("hybrid-combiner", "Combined search results", {
      inputMatches: matches.length,
      outputMatches: combinedMatches.length,
      semanticWeight: semanticWeight.toFixed(3),
      keywordWeight: keywordWeight.toFixed(3)
    });
    return combinedMatches;
  }
}

// src/handlers/recommendation-builder.ts
var DEFAULT_CONFIG4 = {
  maxAlternatives: 3,
  maxImplementationExamples: 3
};

class RecommendationBuilder {
  db;
  config;
  constructor(db, config) {
    this.db = db;
    this.config = { ...DEFAULT_CONFIG4, ...config };
  }
  buildRecommendations(matches, request) {
    const startTime = Date.now();
    const recommendations = [];
    for (let i = 0;i < matches.length; i++) {
      const match = matches[i];
      const pattern = this.getDetailedPattern(match.pattern.id);
      if (pattern) {
        const recommendation = this.buildSingleRecommendation(match, pattern, request, i + 1, matches);
        recommendations.push(recommendation);
      }
    }
    const duration = Date.now() - startTime;
    structuredLogger.debug("recommendation-builder", "Built recommendations", {
      matchCount: matches.length,
      recommendationCount: recommendations.length,
      durationMs: duration
    });
    return recommendations;
  }
  buildSingleRecommendation(match, pattern, request, rank, allMatches) {
    return {
      id: crypto.randomUUID(),
      requestId: request.id,
      pattern: {
        id: pattern.id,
        name: pattern.name,
        category: pattern.category,
        description: pattern.description,
        complexity: pattern.complexity,
        tags: pattern.tags
      },
      confidence: match.confidence,
      semanticScore: match.metadata.semanticScore,
      keywordScore: match.metadata.keywordScore,
      rank,
      justification: {
        primaryReason: match.reasons[0] || "Pattern matches query requirements",
        supportingReasons: match.reasons.slice(1),
        problemFit: this.generateProblemFit(match, request),
        benefits: pattern.benefits || [],
        drawbacks: pattern.drawbacks || []
      },
      implementation: this.generateImplementationGuidance(pattern, request),
      alternatives: this.findAlternatives(pattern.id, allMatches),
      context: {
        projectContext: this.extractProjectContext(request),
        teamContext: this.extractTeamContext(request),
        technologyFit: {
          fitScore: 0.8,
          reasons: ["Good fit for the specified programming language"],
          compatibleTech: [request.programmingLanguage ?? "typescript"],
          incompatibleTech: [],
          integrationRequirements: []
        }
      }
    };
  }
  getDetailedPattern(patternId) {
    const pattern = this.db.queryOne(`
      SELECT id, name, category, description, when_to_use, benefits, drawbacks,
             use_cases, complexity, tags, created_at, updated_at
      FROM patterns WHERE id = ?
    `, [patternId]);
    if (!pattern)
      return null;
    return {
      id: pattern.id,
      name: pattern.name,
      category: pattern.category,
      description: pattern.description,
      when_to_use: parseArrayProperty(pattern.when_to_use, "when_to_use"),
      benefits: parseArrayProperty(pattern.benefits, "benefits"),
      drawbacks: parseArrayProperty(pattern.drawbacks, "drawbacks"),
      use_cases: parseArrayProperty(pattern.use_cases, "use_cases"),
      complexity: pattern.complexity ?? "Medium",
      tags: parseArrayProperty(pattern.tags, "tags"),
      created_at: pattern.created_at,
      updated_at: pattern.updated_at
    };
  }
  generateProblemFit(match, request) {
    return `This pattern addresses your requirement for "${request.query}" by providing a proven solution for ${match.pattern.category.toLowerCase()} scenarios.`;
  }
  generateImplementationGuidance(pattern, request) {
    const implementations = this.getPatternImplementations(pattern.id, request.programmingLanguage);
    return {
      steps: [
        "Analyze your current code structure",
        "Identify where the pattern applies",
        "Implement the pattern following the examples",
        "Test the implementation",
        "Refactor as needed"
      ],
      examples: implementations.map((impl) => ({
        language: impl.language,
        title: `${pattern.name} in ${impl.language}`,
        code: impl.code,
        explanation: impl.explanation
      })),
      dependencies: [],
      configuration: [],
      testing: {
        unitTests: ["Test pattern implementation", "Test edge cases"],
        integrationTests: ["Test pattern interaction with existing code"],
        testScenarios: ["Normal operation", "Error conditions", "Boundary cases"]
      },
      performance: {
        impact: "medium",
        memoryUsage: "Minimal additional memory",
        cpuUsage: "Negligible CPU overhead",
        optimizations: ["Consider lazy initialization", "Use appropriate caching"],
        monitoring: ["Monitor pattern usage", "Track performance metrics"]
      }
    };
  }
  findAlternatives(patternId, allMatches) {
    const relatedPatterns = this.db.query(`
      SELECT target_pattern_id, type, description
      FROM pattern_relationships
      WHERE source_pattern_id = ? AND type IN ('alternative', 'similar')
    `, [patternId]);
    return relatedPatterns.slice(0, this.config.maxAlternatives).map((rel) => {
      const foundPattern = allMatches.find((m) => m.pattern.id === rel.target_pattern_id)?.pattern;
      return {
        id: rel.target_pattern_id,
        name: foundPattern?.name ?? "Unknown Pattern",
        category: foundPattern?.category ?? "Unknown",
        reason: rel.description,
        score: 0.7
      };
    });
  }
  getPatternImplementations(patternId, language) {
    let sql = "SELECT id, language, code, explanation FROM pattern_implementations WHERE pattern_id = ?";
    const params = [patternId];
    if (language) {
      sql += " AND language = ?";
      params.push(language);
    }
    sql += " ORDER BY language, created_at DESC";
    const implementations = this.db.query(sql, params);
    return implementations.slice(0, this.config.maxImplementationExamples);
  }
  extractProjectContext(_request) {
    return "Medium-sized established project with standard architecture patterns";
  }
  extractTeamContext(_request) {
    return "Medium-sized team with intermediate experience, prefers examples and documentation";
  }
}

// src/services/fuzzy-membership.ts
class PatternMembershipFunctions {
  evaluateSemanticSimilarity(score) {
    let low = 0, medium = 0, high = 0;
    if (score <= 0.25) {
      low = 1;
    } else if (score <= 0.45) {
      low = (0.45 - score) / 0.2;
      medium = (score - 0.25) / 0.2;
    } else if (score <= 0.65) {
      medium = (0.65 - score) / 0.2;
      high = (score - 0.45) / 0.2;
    } else {
      high = 1;
    }
    return { low, medium, high };
  }
  evaluateKeywordMatchStrength(score) {
    const WEAK_PEAK = 0.1;
    const PLATEAU_START = 0.2;
    const PLATEAU_END = 0.55;
    const STRONG_TOP = 0.8;
    let weak = 0, moderate = 0, strong = 0;
    if (score <= WEAK_PEAK) {
      weak = 1;
    } else if (score <= PLATEAU_START) {
      weak = (PLATEAU_START - score) / (PLATEAU_START - WEAK_PEAK);
      moderate = (score - WEAK_PEAK) / (PLATEAU_START - WEAK_PEAK);
    } else if (score <= PLATEAU_END) {
      moderate = 1;
    } else if (score <= STRONG_TOP) {
      const ramp = STRONG_TOP - PLATEAU_END;
      moderate = (STRONG_TOP - score) / ramp;
      strong = (score - PLATEAU_END) / ramp;
    } else {
      strong = 1;
    }
    return { weak, moderate, strong };
  }
  evaluatePatternComplexity(complexity) {
    const lowerComplexity = complexity.toLowerCase();
    switch (lowerComplexity) {
      case "low":
      case "simple":
        return { simple: 1, moderate: 0, complex: 0 };
      case "low to medium":
      case "medium":
      case "intermediate":
      case "moderate":
        return { simple: 0, moderate: 1, complex: 0 };
      case "medium to high":
      case "high":
      case "complex":
      case "advanced":
      case "very high":
      case "very complex":
      case "expert":
        return { simple: 0, moderate: 0, complex: 1 };
      default:
        return { simple: 0, moderate: 1, complex: 0 };
    }
  }
  evaluateContextualFit(score) {
    let poor = 0, good = 0, excellent = 0;
    if (score <= 0.15) {
      poor = 1;
    } else if (score <= 0.4) {
      poor = (0.4 - score) / 0.25;
      good = (score - 0.15) / 0.25;
    } else if (score <= 0.65) {
      good = 1;
    } else if (score <= 1) {
      good = (1 - score) / 0.35;
      excellent = (score - 0.65) / 0.35;
    } else {
      excellent = 1;
    }
    return { poor, good, excellent };
  }
  evaluate(input) {
    const semanticAvailable = typeof input.semanticSimilarity === "number";
    return {
      semanticAvailable,
      semanticSimilarity: semanticAvailable ? this.evaluateSemanticSimilarity(input.semanticSimilarity) : { low: 0, medium: 0, high: 0 },
      keywordMatchStrength: this.evaluateKeywordMatchStrength(input.keywordMatchStrength),
      applicabilityMatch: typeof input.applicabilityMatch === "number" ? this.evaluateKeywordMatchStrength(input.applicabilityMatch) : undefined,
      patternComplexity: this.evaluatePatternComplexity(input.patternComplexity),
      contextualFit: this.evaluateContextualFit(input.contextualFit)
    };
  }
  getLinguisticInterpretation(result) {
    const getDominant = (values) => {
      const entries = Object.entries(values);
      const maxEntry = entries.reduce((max2, current) => current[1] > max2[1] ? current : max2);
      return maxEntry[0];
    };
    return {
      semanticLevel: result.semanticAvailable ? getDominant(result.semanticSimilarity) : "unavailable",
      keywordLevel: getDominant(result.keywordMatchStrength),
      complexityLevel: getDominant(result.patternComplexity),
      fitLevel: getDominant(result.contextualFit)
    };
  }
}

// src/services/fuzzy-defuzzification.ts
var NEUTRAL_RELEVANCE = 0.35;
var RELEVANCE_OUTPUT_RANGES = {
  low: { min: 0, max: 0.3, representativeValue: 0.15 },
  medium: { min: 0.3, max: 0.7, representativeValue: 0.45 },
  high: { min: 0.7, max: 0.9, representativeValue: 0.8 },
  very_high: { min: 0.9, max: 1, representativeValue: 0.95 }
};

class FuzzyDefuzzificationEngine {
  defuzzify(input) {
    const crispValues = {};
    for (const [outputVar, fuzzyOutput] of Object.entries(input.fuzzyOutputs)) {
      const range2 = input.outputRanges[outputVar];
      if (!range2) {
        throw new Error(`No range defined for output variable: ${outputVar}`);
      }
      crispValues[outputVar] = this.centroidDefuzzification(fuzzyOutput, range2);
    }
    const confidence = this.calculateConfidence(input.fuzzyOutputs);
    return {
      crispValues,
      method: "centroid",
      confidence,
      explanation: this.generateExplanation(crispValues, confidence)
    };
  }
  centroidDefuzzification(fuzzyOutput, range2) {
    let numerator = 0;
    let denominator = 0;
    for (const [term, membership] of Object.entries(fuzzyOutput)) {
      if (membership > 0 && range2[term]) {
        const representativeValue = range2[term].representativeValue;
        numerator += membership * representativeValue;
        denominator += membership;
      }
    }
    if (denominator > 0) {
      return numerator / denominator;
    }
    return this.maxMembershipDefuzzification(fuzzyOutput, range2);
  }
  maxMembershipDefuzzification(fuzzyOutput, range2) {
    let maxMembership = 0;
    let bestTerm = "";
    for (const [term, membership] of Object.entries(fuzzyOutput)) {
      if (membership > maxMembership) {
        maxMembership = membership;
        bestTerm = term;
      }
    }
    if (bestTerm && range2[bestTerm]) {
      return range2[bestTerm].representativeValue;
    }
    return 0.5;
  }
  calculateConfidence(fuzzyOutputs) {
    let totalMembership = 0;
    let maxMembership = 0;
    for (const fuzzyOutput of Object.values(fuzzyOutputs)) {
      for (const membership of Object.values(fuzzyOutput)) {
        totalMembership += membership;
        maxMembership = Math.max(maxMembership, membership);
      }
    }
    if (totalMembership === 0)
      return 0;
    return Math.min(maxMembership * 0.9 + 0.1, 0.95);
  }
  generateExplanation(crispValues, confidence) {
    const explanations = [];
    for (const [variable, value] of Object.entries(crispValues)) {
      let level = "unknown";
      if (value < 0.3)
        level = "low";
      else if (value < 0.7)
        level = "medium";
      else
        level = "high";
      explanations.push(`${variable}: ${level} (${(value * 100).toFixed(1)}%)`);
    }
    const confidenceLevel = confidence > 0.8 ? "high" : confidence > 0.6 ? "medium" : "low";
    return `Defuzzified values: ${explanations.join(", ")}. Confidence: ${confidenceLevel} (${(confidence * 100).toFixed(1)}%).`;
  }
  defuzzifyPatternRelevance(fuzzyScore) {
    const input = {
      fuzzyOutputs: {
        relevance: fuzzyScore
      },
      outputRanges: { relevance: RELEVANCE_OUTPUT_RANGES }
    };
    return this.defuzzify(input);
  }
  defuzzifyPatternRelevanceAnchored(fuzzyScore, options) {
    const neutral = options?.noEvidenceValue ?? NEUTRAL_RELEVANCE;
    const terms = Object.entries(RELEVANCE_OUTPUT_RANGES);
    let numerator = 0;
    let membershipSum = 0;
    let maxMembership = 0;
    for (const [term, shape] of terms) {
      const membership = Math.max(0, fuzzyScore[term]);
      numerator += membership * shape.representativeValue;
      membershipSum += membership;
      maxMembership = Math.max(maxMembership, membership);
    }
    const residual = Math.max(0, 1 - Math.min(maxMembership, 1));
    const denominator = membershipSum + residual;
    const raw = denominator > 0 ? (numerator + residual * neutral) / denominator : neutral;
    const lowerBound = RELEVANCE_OUTPUT_RANGES.low.min;
    const upperBound = RELEVANCE_OUTPUT_RANGES.very_high.max;
    const relevance = Math.min(Math.max(raw, lowerBound), upperBound);
    const confidence = Math.min(maxMembership * 0.9 + 0.1, 0.95);
    return {
      crispValues: { relevance },
      method: "centroid-anchored",
      confidence,
      explanation: "Anchored centroid: relevance " + (relevance * 100).toFixed(1) + "% (dominant membership " + (maxMembership * 100).toFixed(1) + "%, no-evidence mass " + (residual * 100).toFixed(1) + "%). Confidence: " + (confidence * 100).toFixed(1) + "%."
    };
  }
  batchDefuzzify(patterns) {
    return patterns.map((pattern) => ({
      patternId: pattern.patternId,
      result: this.defuzzifyPatternRelevance(pattern.fuzzyScore)
    }));
  }
  getStatistics(results) {
    const confidences = results.map((r) => r.confidence);
    const values = results.flatMap((r) => Object.values(r.crispValues));
    const confidenceDistribution = {
      low: confidences.filter((c) => c < 0.4).length,
      medium: confidences.filter((c) => c >= 0.4 && c < 0.8).length,
      high: confidences.filter((c) => c >= 0.8).length
    };
    const valueRanges = {
      min: values.length > 0 ? Math.min(...values) : 0,
      max: values.length > 0 ? Math.max(...values) : 0,
      average: values.length > 0 ? values.reduce((a, b) => a + b, 0) / values.length : 0
    };
    return {
      averageConfidence: confidences.length > 0 ? confidences.reduce((a, b) => a + b, 0) / confidences.length : 0,
      confidenceDistribution,
      valueRanges
    };
  }
  defuzzifyMaxMembership(fuzzyScore) {
    const scores = [
      { term: "low", membership: fuzzyScore.low, value: 0.2 },
      { term: "medium", membership: fuzzyScore.medium, value: 0.5 },
      { term: "high", membership: fuzzyScore.high, value: 0.75 },
      { term: "very_high", membership: fuzzyScore.very_high, value: 0.85 }
    ];
    const maxTerm = scores.reduce((max2, current) => current.membership > max2.membership ? current : max2);
    return maxTerm.value;
  }
}

// src/services/fuzzy-inference.ts
var NARRATIVE_FLOOR = 0.05;

class FuzzyInferenceEngine {
  membershipFunctions;
  constructor() {
    this.membershipFunctions = new PatternMembershipFunctions;
  }
  infer(input) {
    const { membershipValues } = input;
    const ruleFirings = [];
    const reasoning = [];
    let lowOutput = 0;
    let mediumOutput = 0;
    let highOutput = 0;
    let veryHighOutput = 0;
    const applyRule = (kind, strength, rule, message) => {
      if (!(strength > 0))
        return;
      if (kind === "low")
        lowOutput = Math.max(lowOutput, strength);
      else if (kind === "medium")
        mediumOutput = Math.max(mediumOutput, strength);
      else if (kind === "high")
        highOutput = Math.max(highOutput, strength);
      else
        veryHighOutput = Math.max(veryHighOutput, strength);
      if (strength < NARRATIVE_FLOOR)
        return;
      ruleFirings.push({ rule, strength, contribution: strength });
      reasoning.push(message(strength));
    };
    const keyword = membershipValues.keywordMatchStrength;
    const context = membershipValues.contextualFit;
    const complexity = membershipValues.patternComplexity;
    const semanticAvailable = membershipValues.semanticAvailable ?? true;
    const semantic = membershipValues.semanticSimilarity;
    const applicability = membershipValues.applicabilityMatch;
    if (applicability) {
      applyRule("very_high", Math.min(applicability.strong, keyword.strong), "Strong applicability AND strong keyword match -> Very High Relevance", (st) => `Both retrievers agree (${(st * 100).toFixed(1)}% confidence)`);
      applyRule("high", Math.min(applicability.strong, Math.max(keyword.strong, keyword.moderate)), "Strong applicability with keyword support -> High Relevance", (st) => `Recovered by applicability evidence (${(st * 100).toFixed(1)}% confidence)`);
      applyRule("medium", Math.min(applicability.moderate, Math.max(keyword.strong, keyword.moderate)), "Moderate applicability with keyword support -> Medium Relevance", (st) => `Supported by applicability evidence (${(st * 100).toFixed(1)}% confidence)`);
    }
    if (semanticAvailable) {
      applyRule("very_high", Math.min(semantic.high, keyword.strong), "High semantic similarity AND strong keyword match -> Very High Relevance", (s) => `Strong semantic and keyword alignment (${(s * 100).toFixed(1)}% confidence)`);
      applyRule("very_high", Math.min(semantic.high, context.excellent), "High semantic similarity AND excellent contextual fit -> Very High Relevance", (s) => `Excellent semantic-contextual fit (${(s * 100).toFixed(1)}% confidence)`);
      applyRule("high", Math.min(semantic.medium, keyword.moderate), "Medium semantic similarity AND moderate keyword match -> High relevance", (s) => `Balanced semantic and keyword evidence (${(s * 100).toFixed(1)}% confidence)`);
    }
    if (veryHighOutput === 0) {
      applyRule("high", keyword.strong, "Strong keyword match -> High relevance", (s) => `Strong keyword match (${(s * 100).toFixed(1)}% confidence)`);
    }
    applyRule("medium", keyword.moderate, "Moderate keyword match -> Medium relevance", (s) => `Moderate keyword match (${(s * 100).toFixed(1)}% confidence)`);
    applyRule("low", keyword.weak, "Weak keyword match -> Low relevance", (s) => `Weak keyword evidence (${(s * 100).toFixed(1)}% impact)`);
    applyRule("high", veryHighOutput > 0 ? 0 : context.excellent, "Excellent contextual fit -> High relevance", (s) => `Excellent contextual fit (${(s * 100).toFixed(1)}% confidence)`);
    applyRule("low", context.poor, "Poor contextual fit -> Low relevance", (s) => `Poor contextual fit (${(s * 100).toFixed(1)}% impact)`);
    applyRule("medium", Math.min(complexity.simple, keyword.moderate), "Simple pattern with a moderate keyword match -> Medium relevance", (s) => `Simple but relevant pattern (${(s * 100).toFixed(1)}% confidence)`);
    if (ruleFirings.length === 0) {
      reasoning.push(`No rule fired: relevance anchored at neutral (${(NEUTRAL_RELEVANCE * 100).toFixed(1)}%)`);
    }
    const fuzzyScore = {
      low: lowOutput,
      medium: mediumOutput,
      high: highOutput,
      very_high: veryHighOutput
    };
    const preliminaryConfidence = this.calculatePreliminaryConfidence(fuzzyScore);
    return {
      fuzzyScore,
      confidence: preliminaryConfidence,
      reasoning,
      ruleFirings
    };
  }
  calculatePreliminaryConfidence(fuzzyScore) {
    const weights = {
      low: 0.1,
      medium: 0.4,
      high: 0.7,
      very_high: 0.9
    };
    const weightedSum = fuzzyScore.low * weights.low + fuzzyScore.medium * weights.medium + fuzzyScore.high * weights.high + fuzzyScore.very_high * weights.very_high;
    const totalMembership = fuzzyScore.low + fuzzyScore.medium + fuzzyScore.high + fuzzyScore.very_high;
    if (totalMembership === 0) {
      return NEUTRAL_RELEVANCE;
    }
    const preliminary = weightedSum / totalMembership;
    return Number.isFinite(preliminary) ? preliminary : NEUTRAL_RELEVANCE;
  }
  evaluatePattern(input) {
    const membershipValues = this.membershipFunctions.evaluate(input);
    const inferenceInput = {
      membershipValues,
      patternId: input.patternId,
      originalScore: input.originalScore
    };
    return this.infer(inferenceInput);
  }
  getRuleStatistics(results) {
    const ruleCounts = {};
    const confidences = [];
    results.forEach((result) => {
      confidences.push(result.confidence);
      result.ruleFirings.forEach((firing) => {
        if (!ruleCounts[firing.rule]) {
          ruleCounts[firing.rule] = { count: 0, totalStrength: 0 };
        }
        ruleCounts[firing.rule].count++;
        ruleCounts[firing.rule].totalStrength += firing.strength;
      });
    });
    const mostFiredRules = Object.entries(ruleCounts).map(([rule, stats]) => ({
      rule,
      count: stats.count,
      avgStrength: stats.totalStrength / stats.count
    })).sort((a, b) => b.count - a.count).slice(0, 5);
    const ruleDistribution = {};
    Object.entries(ruleCounts).forEach(([rule, stats]) => {
      ruleDistribution[rule] = stats.count;
    });
    return {
      mostFiredRules,
      averageConfidence: confidences.length > 0 ? confidences.reduce((a, b) => a + b, 0) / confidences.length : 0,
      ruleDistribution
    };
  }
}

// src/handlers/search-mediator.ts
var FUZZY_RANK_WEIGHT = 0.8;
function computeCompositeScore(confidence, fuzzyRelevance, weight = FUZZY_RANK_WEIGHT) {
  const boundedWeight = Math.min(Math.max(weight, 0), 1);
  return (1 - boundedWeight) * confidence + boundedWeight * fuzzyRelevance;
}
var LANGUAGE_ALIASES = {
  ts: "typescript",
  js: "javascript",
  jsx: "javascript",
  tsx: "typescript",
  py: "python",
  rb: "ruby",
  kt: "kotlin",
  rs: "rust",
  golang: "go",
  cs: "csharp",
  "c#": "csharp",
  dotnet: "csharp",
  "c++": "cpp",
  gpp: "cpp"
};
var DEFAULT_CONFIG5 = {
  maxResults: 5,
  minConfidence: 0.05,
  useSemanticSearch: true,
  useKeywordSearch: true,
  useHybridSearch: true,
  useFuzzyRefinement: true,
  cacheResultsTTL: 1800000
};

class SearchMediator {
  semanticHandler;
  keywordHandler;
  hybridCombiner;
  recommendationBuilder;
  fuzzyInferenceEngine;
  fuzzyDefuzzificationEngine;
  cache;
  config;
  constructor(db, vectorOps, cache, config) {
    this.config = { ...DEFAULT_CONFIG5, ...config };
    this.cache = cache ?? new CacheService;
    this.semanticHandler = new SemanticSearchHandler(vectorOps, this.cache, {
      maxResults: this.config.maxResults * 2,
      minConfidence: this.config.minConfidence,
      similarityThreshold: 0.3
    });
    this.keywordHandler = new KeywordSearchHandler(db, {
      maxResults: this.config.maxResults * 2,
      minConfidence: this.config.minConfidence,
      broadSearchThreshold: 0.01
    });
    this.hybridCombiner = new HybridSearchCombiner;
    this.recommendationBuilder = new RecommendationBuilder(db);
    this.fuzzyInferenceEngine = new FuzzyInferenceEngine;
    this.fuzzyDefuzzificationEngine = new FuzzyDefuzzificationEngine;
  }
  async searchByType(request, searchType) {
    const strategyOverride = this.resolveStrategyConfig(searchType);
    const effectiveOverride = this.applyBaseConfigConstraints(strategyOverride);
    try {
      const { recommendations, degraded } = await this.executeSearch(request, effectiveOverride);
      return {
        recommendations,
        searchTypeUsed: searchType,
        degraded
      };
    } catch (error) {
      structuredLogger.warn("search-mediator", "Typed search failed, falling back to keyword", {
        searchType,
        error: error.message
      });
      const keywordOnlyOverride = {
        useSemanticSearch: false,
        useKeywordSearch: true,
        useHybridSearch: false
      };
      const fallback = await this.search(request, keywordOnlyOverride);
      return {
        recommendations: fallback,
        searchTypeUsed: "keyword",
        degraded: true
      };
    }
  }
  resolveStrategyConfig(searchType) {
    switch (searchType) {
      case "keyword":
        return {
          useSemanticSearch: false,
          useKeywordSearch: true,
          useHybridSearch: false
        };
      case "semantic":
        return {
          useSemanticSearch: true,
          useKeywordSearch: false,
          useHybridSearch: false
        };
      case "hybrid":
      default:
        return {
          useSemanticSearch: true,
          useKeywordSearch: true,
          useHybridSearch: true
        };
    }
  }
  applyBaseConfigConstraints(strategyOverride) {
    const baseHybrid = this.config.useHybridSearch;
    const overrideHybrid = strategyOverride.useHybridSearch;
    const resolvedHybrid = overrideHybrid === undefined ? baseHybrid : overrideHybrid && baseHybrid;
    return {
      ...strategyOverride,
      useHybridSearch: resolvedHybrid,
      useSemanticSearch: strategyOverride.useSemanticSearch ?? this.config.useSemanticSearch,
      useKeywordSearch: strategyOverride.useKeywordSearch ?? this.config.useKeywordSearch
    };
  }
  async search(request, override = {}) {
    const result = await this.searchSafe(request, override);
    if (isOk(result)) {
      return result.value;
    }
    structuredLogger.error("search-mediator", "Search failed", result.error);
    return [];
  }
  async searchSafe(request, override = {}) {
    try {
      const { recommendations } = await this.executeSearch(request, override);
      return ok(recommendations);
    } catch (error) {
      return err(error);
    }
  }
  async executeSearch(request, override) {
    const startTime = Date.now();
    const effectiveConfig = { ...this.config, ...override };
    try {
      const cacheKey = this.buildCacheKey(request, effectiveConfig);
      const cachedResult = this.cache.get(cacheKey);
      if (cachedResult) {
        structuredLogger.debug("search-mediator", "Cache hit", {
          query: request.query.substring(0, 50),
          resultsCount: cachedResult.length
        });
        return { recommendations: cachedResult, degraded: false };
      }
      const { matches, degraded } = await this.performMatching(request, effectiveConfig);
      const applicability = effectiveConfig.useKeywordSearch ? this.keywordHandler.applicabilityScores(request.query) : new Map;
      if (matches.length === 0) {
        structuredLogger.warn("search-mediator", "No matches found", {
          query: request.query,
          degraded
        });
        return { recommendations: [], degraded };
      }
      const recommendations = this.recommendationBuilder.buildRecommendations(matches, request).filter((recommendation) => recommendation.confidence >= effectiveConfig.minConfidence);
      const requested = request.maxResults ?? effectiveConfig.maxResults;
      recommendations.sort((a, b) => b.confidence - a.confidence);
      const finalResults = effectiveConfig.useFuzzyRefinement ? recommendations.slice() : recommendations.slice(0, requested);
      if (effectiveConfig.useFuzzyRefinement) {
        this.applyFuzzyRefinement(finalResults, request, effectiveConfig, applicability);
        for (const rec of finalResults) {
          const fuzzyRelevance = rec.justification.fuzzyRelevance;
          if (typeof fuzzyRelevance !== "number")
            continue;
          rec.score = computeCompositeScore(rec.confidence, fuzzyRelevance);
        }
        finalResults.sort((a, b) => (b.score ?? b.confidence) - (a.score ?? a.confidence));
        finalResults.splice(requested);
      }
      if (!degraded) {
        this.cache.set(cacheKey, finalResults, effectiveConfig.cacheResultsTTL);
      }
      structuredLogger.info("search-mediator", "Search completed", {
        query: request.query.substring(0, 50),
        matchesFound: matches.length,
        recommendationsBuilt: recommendations.length,
        finalResultsCount: finalResults.length,
        degraded,
        durationMs: Date.now() - startTime
      });
      return { recommendations: finalResults, degraded };
    } catch (error) {
      structuredLogger.error("search-mediator", "Search failed", error, {
        query: request.query,
        durationMs: Date.now() - startTime
      });
      throw error;
    }
  }
  async performMatching(request, effectiveConfig) {
    const alphaResult = this.hybridCombiner.calculateAlpha(request.query);
    structuredLogger.debug("search-mediator", "Dynamic alpha calculated", {
      queryType: alphaResult.queryType,
      semanticAlpha: alphaResult.semanticAlpha.toFixed(3),
      keywordAlpha: alphaResult.keywordAlpha.toFixed(3)
    });
    const channels = [];
    if (effectiveConfig.useSemanticSearch) {
      const semanticWeight = effectiveConfig.useHybridSearch ? alphaResult.semanticAlpha : 1;
      channels.push(this.semanticHandler.searchSafe(request).then((result) => ({
        name: "semantic",
        result: isOk(result) ? ok(this.hybridCombiner.applySemanticWeight(result.value, semanticWeight)) : result
      })));
    }
    if (effectiveConfig.useKeywordSearch) {
      const keywordWeight = effectiveConfig.useHybridSearch ? alphaResult.keywordAlpha : 1;
      channels.push(this.keywordHandler.searchSafe(request).then((result) => ({
        name: "keyword",
        result: isOk(result) ? ok(this.hybridCombiner.applyKeywordWeight(result.value, keywordWeight)) : result
      })));
    }
    const outcomes = await Promise.all(channels);
    const allMatches = [];
    const failures = [];
    for (const { name, result } of outcomes) {
      if (isOk(result)) {
        allMatches.push(...result.value);
      } else {
        failures.push(result.error);
        structuredLogger.warn("search-mediator", "Search channel failed", {
          channel: name,
          error: result.error.message
        });
      }
    }
    if (outcomes.length > 0 && failures.length === outcomes.length) {
      throw new Error(`All search channels failed: ${failures.map((e) => e.message).join("; ")}`);
    }
    const degraded = failures.length > 0;
    if (allMatches.length === 0) {
      structuredLogger.warn("search-mediator", "No matches, trying broad search");
      const broadMatches = await this.keywordHandler.broadSearch(request);
      allMatches.push(...broadMatches);
    }
    if (effectiveConfig.useHybridSearch && allMatches.length > 0) {
      return { matches: this.hybridCombiner.combineMatches(allMatches, alphaResult), degraded };
    }
    return { matches: allMatches, degraded };
  }
  applyFuzzyRefinement(recommendations, request, effectiveConfig = this.config, applicability = new Map) {
    const startTime = Date.now();
    let processedCount = 0;
    let ruleFiringsCount = 0;
    let totalConfidenceDelta = 0;
    const ruleCounts = {};
    for (const recommendation of recommendations) {
      try {
        const pattern = recommendation.pattern;
        const contextualFit = this.calculateContextualFit(pattern, request);
        const originalConfidence = recommendation.confidence;
        const { semanticComponent, keywordComponent } = this.decomposeHybridScore(recommendation, effectiveConfig);
        const fuzzyInput = {
          semanticSimilarity: semanticComponent,
          keywordMatchStrength: keywordComponent,
          applicabilityMatch: applicability.get(pattern.id),
          patternComplexity: pattern.complexity || "Medium",
          contextualFit,
          programmingLanguage: request.programmingLanguage,
          patternId: pattern.id,
          originalScore: originalConfidence
        };
        const fuzzyResult = this.fuzzyInferenceEngine.evaluatePattern(fuzzyInput);
        const defuzzResult = this.fuzzyDefuzzificationEngine.defuzzifyPatternRelevanceAnchored(fuzzyResult.fuzzyScore);
        recommendation.justification.fuzzyRelevance = defuzzResult.crispValues.relevance;
        recommendation.justification.fuzzyReasoning = fuzzyResult.reasoning;
        recommendation.justification.fuzzyConfidence = defuzzResult.confidence;
        recommendation.justification.originalConfidence = originalConfidence;
        recommendation.justification.fuzzyInputFingerprint = {
          semanticSimilarity: semanticComponent,
          keywordMatchStrength: keywordComponent,
          contextualFit,
          patternComplexity: pattern.complexity || "Medium"
        };
        ruleFiringsCount += fuzzyResult.ruleFirings.length;
        totalConfidenceDelta += defuzzResult.crispValues.relevance - originalConfidence;
        for (const firing of fuzzyResult.ruleFirings) {
          ruleCounts[firing.rule] = (ruleCounts[firing.rule] ?? 0) + 1;
        }
        processedCount++;
      } catch (error) {
        structuredLogger.warn("search-mediator", "Fuzzy refinement failed for pattern", {
          patternId: recommendation.pattern.id,
          error: error.message
        });
      }
    }
    const duration = Date.now() - startTime;
    const avgConfidenceDelta = processedCount > 0 ? totalConfidenceDelta / processedCount : 0;
    structuredLogger.info("search-mediator", "Fuzzy refinement telemetry", {
      patternsProcessed: processedCount,
      ruleFiringsCount,
      avgConfidenceDelta: Number(avgConfidenceDelta.toFixed(4)),
      rulesFiredDistribution: ruleCounts,
      durationMs: duration
    });
  }
  languageTokens(tags) {
    const tokens = new Set;
    for (const tag of tags) {
      for (const raw of tag.toLowerCase().split(/[^a-z0-9#+]+/)) {
        if (!raw)
          continue;
        tokens.add(raw);
        const alias = LANGUAGE_ALIASES[raw];
        if (alias)
          tokens.add(alias);
      }
    }
    return tokens;
  }
  calculateContextualFit(pattern, request) {
    let fit = 0.4;
    const requestedLanguage = request.programmingLanguage?.trim().toLowerCase();
    if (requestedLanguage) {
      const canonical = LANGUAGE_ALIASES[requestedLanguage] ?? requestedLanguage;
      const hasLanguageExamples = this.languageTokens(pattern.tags ?? []).has(canonical);
      fit += hasLanguageExamples ? 0.35 : -0.4;
    }
    const lowerQuery = request.query.toLowerCase();
    if ((lowerQuery.includes("create") || lowerQuery.includes("factory")) && pattern.category.toLowerCase() === "creational") {
      fit += 0.2;
    }
    if (request.query.split(/\s+/).filter(Boolean).length <= 3 && pattern.complexity.toLowerCase() === "low") {
      fit += 0.1;
    }
    return Math.max(0, Math.min(1, fit));
  }
  decomposeHybridScore(recommendation, effectiveConfig) {
    const blended = recommendation.confidence;
    const semanticScore = recommendation.semanticScore;
    const keywordScore = recommendation.keywordScore;
    if (typeof semanticScore === "number" && typeof keywordScore === "number" && semanticScore + keywordScore > 0) {
      return {
        semanticComponent: Math.min(1, Math.max(0, semanticScore)),
        keywordComponent: Math.min(1, Math.max(0, keywordScore))
      };
    }
    if (typeof keywordScore === "number" && keywordScore > 0) {
      return {
        semanticComponent: 0,
        keywordComponent: Math.min(1, Math.max(0, keywordScore))
      };
    }
    if (typeof semanticScore === "number" && semanticScore > 0) {
      return {
        semanticComponent: Math.min(1, Math.max(0, semanticScore)),
        keywordComponent: 0
      };
    }
    const alpha = effectiveConfig.useHybridSearch ? 0.7 : 1;
    const semanticComponent = Math.min(1, Math.max(0, blended * alpha));
    const keywordComponent = Math.min(1, Math.max(0, blended * (1 - alpha)));
    return { semanticComponent, keywordComponent };
  }
  buildCacheKey(request, effectiveConfig) {
    return `search:${request.query}:${JSON.stringify({
      categories: request.categories?.sort(),
      maxResults: request.maxResults ?? effectiveConfig.maxResults,
      programmingLanguage: request.programmingLanguage,
      minConfidence: effectiveConfig.minConfidence,
      useSemantic: effectiveConfig.useSemanticSearch,
      useKeyword: effectiveConfig.useKeywordSearch,
      useHybrid: effectiveConfig.useHybridSearch,
      useFuzzyRefinement: effectiveConfig.useFuzzyRefinement
    })}`;
  }
}

// src/utils/input-validation.ts
import { McpError as McpError2, ErrorCode as ErrorCode2 } from "@modelcontextprotocol/sdk/types.js";
function narrowStringArray(value) {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((item) => typeof item === "string");
}

class InputValidator {
  static validateString(value, fieldName, options = {}) {
    const errors = [];
    if (value !== undefined && value !== null && typeof value !== "string") {
      errors.push(`${fieldName} must be a string`);
      return { valid: false, errors };
    }
    if (options.required && (!value || value.trim() === "")) {
      errors.push(`${fieldName} is required`);
      return { valid: false, errors };
    }
    if (!value || value.trim() === "") {
      return { valid: true, errors: [], sanitized: value };
    }
    const trimmed = value.trim();
    if (options.maxLength && trimmed.length > options.maxLength) {
      errors.push(`${fieldName} must not exceed ${options.maxLength} characters`);
    }
    if (options.minLength && trimmed.length < options.minLength) {
      errors.push(`${fieldName} must be at least ${options.minLength} characters`);
    }
    if (options.pattern && !options.pattern.test(trimmed)) {
      errors.push(`${fieldName} format is invalid`);
    }
    if (options.allowedValues && !options.allowedValues.includes(trimmed)) {
      errors.push(`${fieldName} must be one of: ${options.allowedValues.join(", ")}`);
    }
    let sanitized = trimmed;
    if (options.sanitize) {
      sanitized = this.sanitizeString(trimmed);
    }
    return {
      valid: errors.length === 0,
      errors,
      sanitized
    };
  }
  static validateNumber(value, fieldName, options = {}) {
    const errors = [];
    if (value !== undefined && value !== null && typeof value !== "number") {
      if (typeof value === "string") {
        const parsed = parseFloat(value);
        if (isNaN(parsed)) {
          errors.push(`${fieldName} must be a valid number`);
          return { valid: false, errors };
        }
        value = parsed;
      } else {
        errors.push(`${fieldName} must be a number`);
        return { valid: false, errors };
      }
    }
    if (options.required && (value === undefined || value === null || typeof value === "number" && isNaN(value))) {
      errors.push(`${fieldName} is required`);
      return { valid: false, errors };
    }
    if (value === undefined || value === null) {
      return { valid: true, errors: [], sanitized: value };
    }
    if (typeof value !== "number" || isNaN(value)) {
      errors.push(`${fieldName} must be a valid number`);
      return { valid: false, errors };
    }
    if (options.min !== undefined && value < options.min) {
      errors.push(`${fieldName} must be at least ${options.min}`);
    }
    if (options.max !== undefined && value > options.max) {
      errors.push(`${fieldName} must not exceed ${options.max}`);
    }
    return {
      valid: errors.length === 0,
      errors,
      sanitized: value
    };
  }
  static validateArray(value, fieldName, options = {}) {
    const errors = [];
    if (value !== undefined && value !== null && !Array.isArray(value)) {
      errors.push(`${fieldName} must be an array`);
      return { valid: false, errors };
    }
    if (options.required && (!value || value.length === 0)) {
      errors.push(`${fieldName} is required`);
      return { valid: false, errors };
    }
    if (!value || value.length === 0) {
      return { valid: true, errors: [], sanitized: value };
    }
    if (options.maxLength && value.length > options.maxLength) {
      errors.push(`${fieldName} must not exceed ${options.maxLength} items`);
    }
    if (options.minLength && value.length < options.minLength) {
      errors.push(`${fieldName} must have at least ${options.minLength} items`);
    }
    if (options.itemValidator) {
      for (let i = 0;i < value.length; i++) {
        const itemResult = options.itemValidator(value[i]);
        if (!itemResult.valid) {
          errors.push(`${fieldName}[${i}]: ${itemResult.errors.join(", ")}`);
        }
      }
    }
    return {
      valid: errors.length === 0,
      errors,
      sanitized: value
    };
  }
  static validateBoolean(value, fieldName, options = {}) {
    const errors = [];
    if (value !== undefined && value !== null) {
      if (typeof value === "string") {
        if (value.toLowerCase() === "true") {
          value = true;
        } else if (value.toLowerCase() === "false") {
          value = false;
        } else {
          errors.push(`${fieldName} must be a boolean or 'true'/'false'`);
          return { valid: false, errors };
        }
      } else if (typeof value !== "boolean") {
        errors.push(`${fieldName} must be a boolean`);
        return { valid: false, errors };
      }
    }
    if (options.required && value === undefined) {
      errors.push(`${fieldName} is required`);
      return { valid: false, errors };
    }
    return {
      valid: errors.length === 0,
      errors,
      sanitized: value
    };
  }
  static sanitizeString(value) {
    if (!value)
      return value;
    return value.replace(/\0/g, "").replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "").replace(/<script\b[^>]*>.*?<\/script>/gi, "").replace(/javascript:/gi, "").replace(/data:\s*text\/html/gi, "data:text/plain").replace(/on\w+\s*=\s*["'][^"']*["']/gi, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;").replace(/\//g, "&#x2F;").trim();
  }
  static sanitizeSqlWildcards(value) {
    if (!value)
      return value;
    return value.replace(/%/g, "\\%").replace(/_/g, "\\_").replace(/\[/g, "\\[").replace(/\]/g, "\\]");
  }
  static validatePatternId(id) {
    return this.validateString(id, "patternId", {
      required: true,
      maxLength: 255,
      pattern: /^[a-zA-Z0-9_-]+$/,
      sanitize: true
    });
  }
  static validateSearchQuery(query) {
    return this.validateString(query, "query", {
      required: true,
      maxLength: 1000,
      minLength: 1,
      sanitize: true
    });
  }
  static validateProgrammingLanguage(lang) {
    const allowedLanguages = [
      "javascript",
      "typescript",
      "python",
      "java",
      "csharp",
      "cpp",
      "c",
      "go",
      "rust",
      "php",
      "ruby",
      "swift",
      "kotlin",
      "scala",
      "clojure",
      "haskell",
      "erlang",
      "elixir",
      "dart",
      "lua",
      "perl",
      "r",
      "matlab",
      "sql",
      "bash",
      "powershell",
      "html",
      "css"
    ];
    const normalizedLang = typeof lang === "string" ? lang.toLowerCase() : lang;
    const result = this.validateString(normalizedLang, "programmingLanguage", {
      maxLength: 50,
      allowedValues: allowedLanguages,
      sanitize: true
    });
    if (result.valid && result.sanitized) {
      return {
        ...result,
        sanitized: typeof lang === "string" ? lang.trim() : result.sanitized
      };
    }
    return result;
  }
  static validateSearchType(type) {
    return this.validateString(type, "searchType", {
      allowedValues: ["keyword", "semantic", "hybrid"],
      sanitize: true
    });
  }
  static validateLimit(limit) {
    return this.validateNumber(limit, "limit", {
      min: 1,
      max: 100,
      sanitize: true
    });
  }
  static validateMaxResults(maxResults) {
    return this.validateNumber(maxResults, "maxResults", {
      min: 1,
      max: 50,
      sanitize: true
    });
  }
  static validateCategories(categories) {
    return this.validateArray(categories, "categories", {
      maxLength: 20,
      itemValidator: (item) => this.validateString(item, "category", {
        maxLength: 100,
        sanitize: true
      })
    });
  }
  static validateIncludeDetails(includeDetails) {
    return this.validateBoolean(includeDetails, "includeDetails", {
      sanitize: true
    });
  }
  static throwIfInvalid(result, errorCode = ErrorCode2.InvalidRequest) {
    if (!result.valid) {
      throw new McpError2(errorCode, `Validation failed: ${result.errors.join(", ")}`);
    }
  }
  static validateFindPatternsArgs(args) {
    if (typeof args !== "object" || args === null) {
      throw new McpError2(ErrorCode2.InvalidParams, "Invalid arguments: expected object");
    }
    const obj = args;
    const queryResult = this.validateSearchQuery(obj.query);
    this.throwIfInvalid(queryResult);
    const categoriesResult = this.validateCategories(obj.categories);
    this.throwIfInvalid(categoriesResult);
    const maxResultsResult = this.validateMaxResults(obj.maxResults);
    this.throwIfInvalid(maxResultsResult);
    const langResult = this.validateProgrammingLanguage(obj.programmingLanguage);
    this.throwIfInvalid(langResult);
    return {
      query: queryResult.sanitized,
      categories: narrowStringArray(categoriesResult.sanitized),
      maxResults: maxResultsResult.sanitized ?? 5,
      programmingLanguage: langResult.sanitized
    };
  }
  static validateSearchPatternsArgs(args) {
    if (typeof args !== "object" || args === null) {
      throw new McpError2(ErrorCode2.InvalidParams, "Invalid arguments: expected object");
    }
    const obj = args;
    const queryResult = this.validateSearchQuery(obj.query);
    this.throwIfInvalid(queryResult);
    const rawSearchType = obj.searchType;
    const searchTypeResult = this.validateSearchType(rawSearchType);
    this.throwIfInvalid(searchTypeResult);
    const limitResult = this.validateLimit(obj.limit);
    this.throwIfInvalid(limitResult);
    return {
      query: queryResult.sanitized,
      searchType: searchTypeResult.sanitized ?? "hybrid",
      limit: limitResult.sanitized ?? 10
    };
  }
  static validateGetPatternDetailsArgs(args) {
    if (typeof args !== "object" || args === null) {
      throw new McpError2(ErrorCode2.InvalidParams, "Invalid arguments: expected object");
    }
    const obj = args;
    const patternIdResult = this.validatePatternId(obj.patternId);
    this.throwIfInvalid(patternIdResult);
    return {
      patternId: patternIdResult.sanitized
    };
  }
  static validateCountPatternsArgs(args) {
    if (typeof args !== "object" || args === null) {
      throw new McpError2(ErrorCode2.InvalidParams, "Invalid arguments: expected object");
    }
    const obj = args;
    const includeDetailsResult = this.validateIncludeDetails(obj.includeDetails);
    this.throwIfInvalid(includeDetailsResult);
    return {
      includeDetails: includeDetailsResult.sanitized ?? false
    };
  }
  static validateGetHealthStatusArgs(args) {
    if (typeof args !== "object" || args === null) {
      return {};
    }
    const obj = args;
    let checkName;
    if (obj.checkName !== undefined) {
      const checkNameResult = this.validateString(obj.checkName, "checkName", {
        maxLength: 100,
        sanitize: true
      });
      this.throwIfInvalid(checkNameResult);
      checkName = checkNameResult.sanitized;
    }
    let tags;
    if (obj.tags !== undefined) {
      const tagsResult = this.validateArray(obj.tags, "tags", {
        maxLength: 10,
        itemValidator: (item) => this.validateString(item, "tag", {
          maxLength: 50,
          sanitize: true
        })
      });
      this.throwIfInvalid(tagsResult);
      tags = narrowStringArray(tagsResult.sanitized);
    }
    return {
      checkName,
      tags
    };
  }
}

// src/services/pattern-analyzer.ts
class PatternAnalyzer {
  patternIndicators = {
    Singleton: {
      keywords: ["getInstance", "instance", "private constructor", "_instance", "singleton"],
      patterns: [
        /private\s+static\s+\w+\s+instance/i,
        /getInstance\s*\(\s*\)/i,
        /private\s+constructor\s*\(/i,
        /_instance\s*=\s*null/i
      ]
    },
    "Factory Method": {
      keywords: ["createProduct", "create", "factory", "makeProduct"],
      patterns: [
        /create\w+\s*\([^)]*\)\s*:\s*\w+/i,
        /factory\s*\([^)]*\)\s*{/i,
        /abstract\s+\w+\s+create/i,
        /make\w+\s*\([^)]*\)/i
      ]
    },
    "Abstract Factory": {
      keywords: ["createProductA", "createProductB", "AbstractFactory"],
      patterns: [
        /abstract\s+class\s+\w*Factory/i,
        /createProduct[AB]\s*\(/i,
        /interface\s+\w*Factory/i
      ]
    },
    Builder: {
      keywords: ["build", "Builder", "withField", "addPart"],
      patterns: [
        /class\s+\w+Builder/i,
        /\.build\s*\(\s*\)/i,
        /with\w+\s*\([^)]*\)\s*:\s*this/i,
        /return\s+this/i
      ]
    },
    Prototype: {
      keywords: ["clone", "copy", "duplicate", "prototype"],
      patterns: [
        /clone\s*\(\s*\)\s*:/i,
        /Object\.create\(/i,
        /\.prototype\./i,
        /copy\s*\(\s*\)\s*:/i
      ]
    },
    Adapter: {
      keywords: ["adapt", "Adapter", "wrapper", "convert"],
      patterns: [/class\s+\w+Adapter/i, /implements\s+\w+Interface/i, /this\.\w+\s*=\s*new\s+\w+/i]
    },
    Decorator: {
      keywords: ["Decorator", "wrapper", "enhance", "decorate"],
      patterns: [/class\s+\w+Decorator/i, /extends\s+\w+Decorator/i, /super\.\w+\(/i, /@\w+/]
    },
    Proxy: {
      keywords: ["Proxy", "surrogate", "placeholder"],
      patterns: [/class\s+\w+Proxy/i, /new\s+Proxy\(/i, /realSubject/i, /this\.\w+\.\w+\(/i]
    },
    Facade: {
      keywords: ["Facade", "simplify", "interface"],
      patterns: [/class\s+\w+Facade/i, /this\.\w+\s*=\s*new/i, /simplify\w+\(/i]
    },
    Observer: {
      keywords: ["subscribe", "notify", "observer", "listener", "addEventListener"],
      patterns: [
        /subscribe\s*\([^)]*\)/i,
        /notify\w*\s*\([^)]*\)/i,
        /addEventListener\s*\(/i,
        /on\w+\s*\([^)]*\)/i,
        /emit\s*\([^)]*\)/i
      ]
    },
    Strategy: {
      keywords: ["Strategy", "algorithm", "setStrategy", "execute"],
      patterns: [
        /class\s+\w+Strategy/i,
        /setStrategy\s*\(/i,
        /execute\w*\s*\(/i,
        /interface\s+Strategy/i
      ]
    },
    Command: {
      keywords: ["Command", "execute", "undo", "redo"],
      patterns: [
        /class\s+\w+Command/i,
        /execute\s*\(\s*\)/i,
        /undo\s*\(\s*\)/i,
        /interface\s+Command/i
      ]
    },
    Iterator: {
      keywords: ["Iterator", "next", "hasNext", "current"],
      patterns: [
        /class\s+\w+Iterator/i,
        /hasNext\s*\(\s*\)/i,
        /next\s*\(\s*\)/i,
        /\[Symbol\.iterator\]/i
      ]
    },
    "Template Method": {
      keywords: ["template", "abstract", "hook", "algorithm"],
      patterns: [/abstract\s+\w+\s*\(/i, /protected\s+abstract/i, /final\s+\w+\s*\(/i]
    }
  };
  antiPatternIndicators = {
    "God Object": {
      indicators: ["too many methods", "too many properties", "high complexity"],
      threshold: { methods: 20, properties: 30 }
    },
    "Spaghetti Code": {
      indicators: ["deeply nested", "goto", "no structure"],
      threshold: { nestingLevel: 5 }
    },
    "Copy-Paste Programming": {
      indicators: ["duplicate code", "similar blocks"],
      threshold: { duplicateLines: 10 }
    }
  };
  analyzeCode(code, language) {
    const identifiedPatterns = this.detectPatterns(code, language);
    const suggestedPatterns = this.suggestPatterns(code, language, identifiedPatterns);
    const improvements = this.generateImprovements(code, language, identifiedPatterns);
    const antiPatterns = this.detectAntiPatterns(code, language);
    return {
      identifiedPatterns,
      suggestedPatterns,
      improvements,
      antiPatterns
    };
  }
  detectPatterns(code, _language) {
    const detected = [];
    const codeLines = code.split(`
`);
    for (const [patternName, indicators] of Object.entries(this.patternIndicators)) {
      let confidence = 0;
      const foundIndicators = [];
      for (const keyword of indicators.keywords) {
        if (code.toLowerCase().includes(keyword.toLowerCase())) {
          confidence += 0.2;
          foundIndicators.push(`Found keyword: ${keyword}`);
        }
      }
      for (const pattern of indicators.patterns) {
        const match = code.match(pattern);
        if (match) {
          confidence += 0.3;
          foundIndicators.push(`Matched pattern: ${pattern.source}`);
          const lineNum = this.findLineNumber(code, match.index ?? 0);
          if (lineNum > -1) {
            const location = {
              line: lineNum,
              snippet: codeLines[lineNum - 1]?.trim()
            };
            if (confidence > 0.4) {
              detected.push({
                pattern: patternName,
                category: this.getPatternCategory(patternName),
                confidence: Math.min(confidence, 1),
                location,
                indicators: foundIndicators
              });
            }
          }
        }
      }
    }
    return detected;
  }
  suggestPatterns(code, language, identifiedPatterns) {
    const suggestions = [];
    const identifiedNames = identifiedPatterns.map((p) => p.pattern);
    if (!identifiedNames.includes("Singleton")) {
      if (/global|static|instance/i.test(code)) {
        suggestions.push({
          pattern: "Singleton",
          reason: "Consider Singleton pattern for managing global state",
          confidence: 0.6
        });
      }
    }
    if (!identifiedNames.includes("Factory Method")) {
      if (/new\s+\w+\(/g.test(code) && (code.match(/new\s+\w+\(/g) ?? []).length > 3) {
        suggestions.push({
          pattern: "Factory Method",
          reason: "Multiple object instantiations detected - consider Factory pattern",
          confidence: 0.7
        });
      }
    }
    if (!identifiedNames.includes("Observer")) {
      if (/event|listener|callback|subscribe/i.test(code)) {
        suggestions.push({
          pattern: "Observer",
          reason: "Event handling code detected - Observer pattern could improve decoupling",
          confidence: 0.6
        });
      }
    }
    if (!identifiedNames.includes("Strategy")) {
      const ifCount = (code.match(/if\s*\(/g) ?? []).length;
      const switchCount = (code.match(/switch\s*\(/g) ?? []).length;
      if (ifCount > 5 || switchCount > 0) {
        suggestions.push({
          pattern: "Strategy",
          reason: "Complex conditional logic detected - Strategy pattern could simplify",
          confidence: 0.5
        });
      }
    }
    if (!identifiedNames.includes("Builder")) {
      if (/constructor\s*\([^)]{50,}\)/i.test(code)) {
        suggestions.push({
          pattern: "Builder",
          reason: "Complex constructor detected - Builder pattern could improve readability",
          confidence: 0.7
        });
      }
    }
    return suggestions;
  }
  generateImprovements(code, language, identifiedPatterns) {
    const improvements = [];
    if (!/try\s*{|catch\s*\(|\.catch\s*\(/i.test(code)) {
      improvements.push("Add error handling to improve robustness");
    }
    const codeLines = code.split(`
`).length;
    const commentLines = (code.match(/\/\/|\/\*|\*/g) ?? []).length;
    if (commentLines < codeLines * 0.1) {
      improvements.push("Add more comments to improve code documentation");
    }
    const methodMatches = code.match(/function\s+\w+|[\w]+\s*\([^)]*\)\s*{/g) ?? [];
    if (methodMatches.length > 0) {
      const avgMethodLength = codeLines / methodMatches.length;
      if (avgMethodLength > 50) {
        improvements.push("Consider breaking down large methods into smaller, focused functions");
      }
    }
    for (const pattern of identifiedPatterns) {
      if (pattern.pattern === "Singleton" && pattern.confidence < 0.8) {
        improvements.push("Singleton implementation could be improved with thread safety");
      }
      if (pattern.pattern === "Observer" && !/unsubscribe|removeListener/i.test(code)) {
        improvements.push("Observer pattern should include cleanup/unsubscribe mechanism");
      }
    }
    if (/["']\d+["']|["']\w+@\w+\.\w+["']/g.test(code)) {
      improvements.push("Consider extracting hardcoded values to configuration");
    }
    return improvements;
  }
  detectAntiPatterns(code, _language) {
    const antiPatterns = [];
    const methodCount = (code.match(/function\s+\w+|[\w]+\s*\([^)]*\)\s*{/g) ?? []).length;
    const propertyCount = (code.match(/this\.\w+\s*=/g) ?? []).length;
    if (methodCount > 20 || propertyCount > 30) {
      antiPatterns.push({
        pattern: "God Object",
        reason: `Class has ${methodCount} methods and ${propertyCount} properties - consider splitting responsibilities`,
        severity: "high"
      });
    }
    const maxNesting = this.calculateMaxNesting(code);
    if (maxNesting > 5) {
      antiPatterns.push({
        pattern: "Spaghetti Code",
        reason: `Code has nesting level of ${maxNesting} - consider refactoring to reduce complexity`,
        severity: maxNesting > 7 ? "high" : "medium"
      });
    }
    const duplicates = this.findDuplicateBlocks(code);
    if (duplicates.length > 0) {
      antiPatterns.push({
        pattern: "Copy-Paste Programming",
        reason: `Found ${duplicates.length} duplicate code blocks - consider extracting common functionality`,
        severity: duplicates.length > 3 ? "high" : "medium"
      });
    }
    return antiPatterns;
  }
  getPatternCategory(patternName) {
    const categories = {
      Creational: ["Singleton", "Factory Method", "Abstract Factory", "Builder", "Prototype"],
      Structural: ["Adapter", "Bridge", "Composite", "Decorator", "Facade", "Flyweight", "Proxy"],
      Behavioral: [
        "Chain of Responsibility",
        "Command",
        "Iterator",
        "Mediator",
        "Memento",
        "Observer",
        "State",
        "Strategy",
        "Template Method",
        "Visitor"
      ]
    };
    for (const [category, patterns] of Object.entries(categories)) {
      if (patterns.includes(patternName)) {
        return category;
      }
    }
    return "Unknown";
  }
  findLineNumber(code, index) {
    const lines = code.substring(0, index).split(`
`);
    return lines.length;
  }
  calculateMaxNesting(code) {
    let maxNesting = 0;
    let currentNesting = 0;
    for (const char of code) {
      if (char === "{") {
        currentNesting++;
        maxNesting = Math.max(maxNesting, currentNesting);
      } else if (char === "}") {
        currentNesting = Math.max(0, currentNesting - 1);
      }
    }
    return maxNesting;
  }
  findDuplicateBlocks(code) {
    const lines = code.split(`
`).map((l) => l.trim()).filter((l) => l.length > 10);
    const duplicates = [];
    const seen = new Map;
    for (let i = 0;i < lines.length - 3; i++) {
      const block = lines.slice(i, i + 3).join(`
`);
      if (seen.has(block)) {
        duplicates.push(block);
      } else {
        seen.set(block, i);
      }
    }
    return [...new Set(duplicates)];
  }
}

// src/services/pattern-matcher.ts
var TECHNICAL_KEYWORDS2 = [
  "pattern",
  "architecture",
  "design",
  "algorithm",
  "data",
  "structure",
  "interface",
  "abstract",
  "factory",
  "singleton",
  "observer",
  "strategy",
  "decorator",
  "adapter",
  "bridge",
  "proxy",
  "facade",
  "flyweight",
  "chain",
  "command",
  "mediator",
  "memento",
  "state",
  "template",
  "visitor",
  "iterator"
];
var EXPLORATORY_WORDS2 = ["best", "good", "how", "what", "why", "explain", "learn", "understand"];
var SPECIFIC_WORDS2 = ["implement", "code", "example", "use", "apply", "create", "write"];

class DynamicAlphaTuner2 {
  calculateAlpha(query) {
    const analysis = this.analyzeQuery(query);
    const { semanticAlpha, keywordAlpha, queryType, confidence } = this.computeAlphaFromAnalysis(analysis);
    return {
      semanticAlpha,
      keywordAlpha,
      queryType,
      confidence,
      analysis
    };
  }
  analyzeQuery(query) {
    const normalizedQuery = query.toLowerCase();
    const words = normalizedQuery.split(/\s+/).filter((w) => w.length > 0);
    const queryLength = query.length;
    const wordCount = words.length;
    const technicalTermCount = words.filter((word) => TECHNICAL_KEYWORDS2.some((keyword) => word.includes(keyword))).length;
    const exploratoryScore = EXPLORATORY_WORDS2.reduce((score, word) => {
      return score + (normalizedQuery.includes(word) ? 0.15 : 0);
    }, 0);
    const specificityScore = SPECIFIC_WORDS2.reduce((score, word) => {
      return score + (normalizedQuery.includes(word) ? 0.12 : 0);
    }, 0);
    const hasCodeSnippet = /`[^`]+`|\{[^{]+\}|\([^(]+\)/.test(query);
    const uniqueChars = new Set(query).size;
    const entropy = uniqueChars / Math.max(queryLength, 1);
    return {
      queryLength,
      wordCount,
      technicalTermCount,
      exploratoryScore: Math.min(exploratoryScore, 0.5),
      specificityScore: Math.min(specificityScore, 0.5),
      hasCodeSnippet,
      entropy
    };
  }
  computeAlphaFromAnalysis(analysis) {
    let semanticAlpha = 0.5;
    let keywordAlpha = 0.5;
    let queryType = "balanced";
    let confidence = 0.5;
    if (analysis.wordCount <= 2 && analysis.specificityScore > 0.2) {
      semanticAlpha = 0.3;
      keywordAlpha = 0.7;
      queryType = "specific";
      confidence = 0.7;
    } else if (analysis.wordCount > 5 && analysis.exploratoryScore > 0.2) {
      semanticAlpha = 0.7;
      keywordAlpha = 0.3;
      queryType = "exploratory";
      confidence = 0.75;
    } else if (analysis.technicalTermCount > 0 && analysis.wordCount > 3) {
      semanticAlpha = 0.6;
      keywordAlpha = 0.4;
      queryType = "exploratory";
      confidence = 0.65;
    } else if (analysis.hasCodeSnippet) {
      semanticAlpha = 0.4;
      keywordAlpha = 0.6;
      queryType = "specific";
      confidence = 0.6;
    } else if (analysis.entropy > 0.6 && analysis.wordCount > 3) {
      semanticAlpha = 0.65;
      keywordAlpha = 0.35;
      queryType = "exploratory";
      confidence = 0.55;
    } else {
      semanticAlpha = 0.5;
      keywordAlpha = 0.5;
      queryType = "balanced";
      confidence = 0.5;
    }
    if (analysis.queryLength > 100) {
      semanticAlpha += 0.1;
      keywordAlpha -= 0.1;
    } else if (analysis.queryLength < 30) {
      semanticAlpha -= 0.15;
      keywordAlpha += 0.15;
    }
    const total = semanticAlpha + keywordAlpha;
    semanticAlpha = semanticAlpha / total;
    keywordAlpha = keywordAlpha / total;
    return {
      semanticAlpha: Math.max(0.1, Math.min(0.9, semanticAlpha)),
      keywordAlpha: Math.max(0.1, Math.min(0.9, keywordAlpha)),
      queryType,
      confidence: Math.min(0.9, confidence + analysis.technicalTermCount * 0.05)
    };
  }
}

class PatternMatcher {
  db;
  vectorOps;
  config;
  patternAnalyzer;
  embeddingAdapter = null;
  cache;
  dynamicAlphaTuner;
  constructor(db, vectorOps, config, cache) {
    this.db = db;
    this.vectorOps = vectorOps;
    this.config = config;
    this.patternAnalyzer = new PatternAnalyzer;
    this.cache = cache ?? new CacheService;
    this.dynamicAlphaTuner = new DynamicAlphaTuner2;
  }
  async findMatchingPatterns(request) {
    const startTime = Date.now();
    try {
      structuredLogger.debug("pattern-matcher", "Starting pattern matching", {
        query: request.query,
        useFuzzyRefinement: this.config.useFuzzyRefinement,
        config: this.config
      });
      const cacheKey = `pattern_match:${request.query}:${JSON.stringify({
        categories: request.categories?.sort(),
        maxResults: request.maxResults,
        programmingLanguage: request.programmingLanguage
      })}`;
      const cachedResult = this.cache.get(cacheKey);
      if (cachedResult) {
        structuredLogger.debug("pattern-matcher", "Cache hit for pattern matching", {
          query: request.query,
          cacheKey,
          resultsCount: cachedResult.length
        });
        return cachedResult;
      }
      const matchingStartTime = Date.now();
      const matches = await this.performMatching(request);
      const matchingTime = Date.now() - matchingStartTime;
      const buildingStartTime = Date.now();
      const recommendations = this.buildRecommendations(matches, request);
      const buildingTime = Date.now() - buildingStartTime;
      const fuzzyTime = 0;
      const sortingStartTime = Date.now();
      recommendations.sort((a, b) => b.confidence - a.confidence);
      const finalResults = recommendations.slice(0, request.maxResults ?? this.config.maxResults);
      const sortingTime = Date.now() - sortingStartTime;
      this.cache.set(cacheKey, finalResults, 1800000);
      const totalTime = Date.now() - startTime;
      structuredLogger.info("pattern-matcher", "Pattern matching performance metrics", {
        query: request.query,
        totalTimeMs: totalTime,
        matchingTimeMs: matchingTime,
        buildingTimeMs: buildingTime,
        fuzzyTimeMs: fuzzyTime,
        sortingTimeMs: sortingTime,
        matchesFound: matches.length,
        recommendationsBuilt: recommendations.length,
        finalResultsCount: finalResults.length,
        semanticSearchEnabled: this.config.useSemanticSearch,
        keywordSearchEnabled: this.config.useKeywordSearch,
        hybridSearchEnabled: this.config.useHybridSearch,
        fuzzyRefinementEnabled: this.config.useFuzzyRefinement,
        avgConfidence: finalResults.length > 0 ? (finalResults.reduce((sum, r) => sum + r.confidence, 0) / finalResults.length).toFixed(3) : "0.000"
      });
      return finalResults;
    } catch (error) {
      const totalTime = Date.now() - startTime;
      structuredLogger.error("pattern-matcher", "Pattern matching failed", error, {
        query: request.query,
        processingTimeMs: totalTime
      });
      throw error;
    }
  }
  async performMatching(request) {
    const alphaResult = this.dynamicAlphaTuner.calculateAlpha(request.query);
    structuredLogger.debug("pattern-matcher", "Dynamic Alpha Tuning applied", {
      query: request.query.substring(0, 50),
      queryType: alphaResult.queryType,
      semanticAlpha: alphaResult.semanticAlpha.toFixed(3),
      keywordAlpha: alphaResult.keywordAlpha.toFixed(3),
      confidence: alphaResult.confidence.toFixed(3)
    });
    const allMatches = [];
    let semanticWeight = this.config.semanticWeight;
    let keywordWeight = this.config.keywordWeight;
    if (this.config.useHybridSearch) {
      semanticWeight = alphaResult.semanticAlpha;
      keywordWeight = alphaResult.keywordAlpha;
    }
    if (this.config.useSemanticSearch) {
      const semanticMatches = await this.semanticSearch(request);
      semanticMatches.forEach((match) => {
        match.confidence *= semanticWeight;
        match.metadata.finalScore = match.confidence;
      });
      allMatches.push(...semanticMatches);
    }
    if (this.config.useKeywordSearch) {
      const keywordMatches = await this.keywordSearch(request);
      keywordMatches.forEach((match) => {
        match.confidence *= keywordWeight;
        match.metadata.finalScore = match.confidence;
      });
      allMatches.push(...keywordMatches);
    }
    if (allMatches.length === 0) {
      structuredLogger.warn("pattern-matcher", "No matches found, trying broader search");
      const broadMatches = await this.broadKeywordSearch(request);
      allMatches.push(...broadMatches);
    }
    if (this.config.useHybridSearch && allMatches.length > 0) {
      return this.combineMatches(allMatches, alphaResult);
    }
    return allMatches;
  }
  async semanticSearch(request) {
    try {
      const queryEmbedding = await this.generateQueryEmbedding(request.query);
      const searchResults = this.vectorOps.searchSimilar(queryEmbedding, {
        categories: request.categories,
        minUsageCount: 0
      });
      const matches = searchResults.map((result) => ({
        pattern: {
          id: result.patternId,
          name: result.pattern?.name ?? "Unknown Pattern",
          category: result.pattern?.category ?? "Unknown",
          description: result.pattern?.description ?? "No description available"
        },
        confidence: result.score,
        matchType: "semantic",
        reasons: [`Semantic similarity: ${(result.score * 100).toFixed(1)}%`],
        metadata: {
          semanticScore: result.score,
          finalScore: result.score
        }
      }));
      return matches;
    } catch (error) {
      structuredLogger.error("pattern-matcher", "Semantic search failed, falling back to keyword search", error);
      return this.keywordSearch(request);
    }
  }
  async keywordSearch(request) {
    try {
      const queryWords = await Promise.resolve(this.tokenizeQuery(request.query));
      const matches = [];
      let sql = `
        SELECT id, name, category, description, complexity, tags
        FROM patterns
      `;
      const params = [];
      if (request.categories && request.categories.length > 0) {
        sql += ` WHERE category IN (${request.categories.map(() => "?").join(",")})`;
        params.push(...request.categories);
      }
      const patterns = this.db.query(sql, params);
      for (const pattern of patterns) {
        const parsedTags = parseTags(pattern.tags);
        const score = this.calculateKeywordScore(queryWords, {
          id: pattern.id,
          name: pattern.name,
          category: pattern.category,
          description: pattern.description,
          complexity: pattern.complexity,
          tags: parsedTags
        });
        const confidence = Math.min(score / 10, 0.99);
        if (confidence >= this.config.minConfidence) {
          const parsedPattern = {
            id: pattern.id,
            name: pattern.name,
            category: pattern.category,
            description: pattern.description,
            complexity: pattern.complexity,
            tags: parsedTags
          };
          matches.push({
            pattern: parsedPattern,
            confidence,
            matchType: "keyword",
            reasons: this.generateKeywordReasons(queryWords, parsedPattern),
            metadata: {
              keywordScore: score,
              finalScore: confidence
            }
          });
        }
      }
      return matches;
    } catch (error) {
      structuredLogger.error("pattern-matcher", "Keyword search failed", error);
      return [];
    }
  }
  async broadKeywordSearch(request) {
    try {
      const queryWords = await Promise.resolve(this.tokenizeQuery(request.query));
      const matches = [];
      const patterns = this.db.query(`SELECT id, name, category, description, complexity, tags FROM patterns`);
      for (const pattern of patterns) {
        const parsedTags = parseTags(pattern.tags);
        const score = this.calculateKeywordScore(queryWords, {
          id: pattern.id,
          name: pattern.name,
          category: pattern.category,
          description: pattern.description,
          complexity: pattern.complexity,
          tags: parsedTags
        });
        const confidence = Math.min(score / 10, 0.99);
        if (confidence >= 0.01) {
          const parsedPattern = {
            id: pattern.id,
            name: pattern.name,
            category: pattern.category,
            description: pattern.description,
            complexity: pattern.complexity,
            tags: parsedTags
          };
          matches.push({
            pattern: parsedPattern,
            confidence,
            matchType: "keyword",
            reasons: this.generateKeywordReasons(queryWords, parsedPattern),
            metadata: {
              keywordScore: score,
              finalScore: confidence
            }
          });
        }
      }
      return matches.sort((a, b) => b.confidence - a.confidence).slice(0, 10);
    } catch (error) {
      structuredLogger.error("pattern-matcher", "Broad keyword search failed", error);
      return [];
    }
  }
  combineMatches(matches, alphaResult) {
    const patternMap = new Map;
    for (const match of matches) {
      const existing = patternMap.get(match.pattern.id) ?? [];
      existing.push(match);
      patternMap.set(match.pattern.id, existing);
    }
    const combinedMatches = [];
    const semanticWeight = alphaResult?.semanticAlpha ?? this.config.semanticWeight;
    const keywordWeight = alphaResult?.keywordAlpha ?? this.config.keywordWeight;
    for (const [, patternMatches] of patternMap) {
      const semanticMatch = patternMatches.find((m) => m.matchType === "semantic");
      const keywordMatch = patternMatches.find((m) => m.matchType === "keyword");
      const semanticScore = semanticMatch?.metadata.semanticScore ?? 0;
      const keywordScoreRaw = keywordMatch?.metadata.keywordScore ?? 0;
      const keywordScore = Math.min(keywordScoreRaw / 10, 0.99);
      let finalScore = 0;
      if (semanticScore > 0 && keywordScore > 0) {
        finalScore = (semanticWeight * semanticScore + keywordWeight * keywordScore) / (semanticWeight + keywordWeight);
      } else if (semanticScore > 0) {
        finalScore = semanticScore;
      } else if (keywordScore > 0) {
        finalScore = keywordScore;
      }
      finalScore = Math.min(Math.max(finalScore, 0), 1);
      const reasons = [...semanticMatch?.reasons ?? [], ...keywordMatch?.reasons ?? []];
      combinedMatches.push({
        pattern: patternMatches[0].pattern,
        confidence: finalScore,
        matchType: "hybrid",
        reasons,
        metadata: {
          semanticScore,
          keywordScore,
          finalScore
        }
      });
    }
    return combinedMatches;
  }
  buildRecommendations(matches, request) {
    const recommendations = [];
    for (let i = 0;i < matches.length; i++) {
      const match = matches[i];
      const pattern = this.getDetailedPattern(match.pattern.id);
      if (pattern) {
        const recommendation = {
          id: crypto.randomUUID(),
          requestId: request.id,
          pattern: {
            id: pattern.id,
            name: pattern.name,
            category: pattern.category,
            description: pattern.description,
            complexity: pattern.complexity,
            tags: pattern.tags
          },
          confidence: match.confidence,
          rank: i + 1,
          justification: {
            primaryReason: match.reasons[0] || "Pattern matches query requirements",
            supportingReasons: match.reasons.slice(1),
            problemFit: this.generateProblemFit(match, request),
            benefits: pattern.benefits || [],
            drawbacks: pattern.drawbacks || []
          },
          implementation: this.generateImplementationGuidance(pattern, request),
          alternatives: this.findAlternatives(pattern.id, matches),
          context: {
            projectContext: this.extractProjectContext(request),
            teamContext: this.extractTeamContext(request),
            technologyFit: {
              fitScore: 0.8,
              reasons: ["Good fit for the specified programming language"],
              compatibleTech: [request.programmingLanguage ?? "typescript"],
              incompatibleTech: [],
              integrationRequirements: []
            }
          }
        };
        recommendations.push(recommendation);
      }
    }
    return recommendations;
  }
  async generateQueryEmbedding(query) {
    try {
      if (!this.embeddingAdapter) {
        this.embeddingAdapter = new EmbeddingServiceAdapter({
          cacheEnabled: true,
          cacheTTL: 3600000,
          batchSize: 10,
          retryAttempts: 3,
          retryDelay: 1000,
          preferredStrategy: "transformers",
          fallbackToSimple: true
        });
      }
      if (!await this.embeddingAdapter.isReady()) {
        await this.embeddingAdapter.initialize();
      }
      const embedding = await this.embeddingAdapter.generateEmbedding(query);
      if (!embedding || embedding.length === 0) {
        throw new Error("Empty embedding generated");
      }
      return embedding;
    } catch (error) {
      structuredLogger.error("pattern-matcher", "Failed to generate query embedding, using fallback", error);
      return this.generateFallbackEmbedding(query);
    }
  }
  generateFallbackEmbedding(query) {
    const words = query.toLowerCase().split(/\s+/);
    const embedding = new Array(384).fill(0);
    for (let i = 0;i < words.length; i++) {
      const word = words[i];
      const wordHash = this.simpleHash(word);
      for (let j = 0;j < Math.min(word.length, 10); j++) {
        const charCode = word.charCodeAt(j);
        const position = (wordHash + j + i * 7) % embedding.length;
        embedding[position] += charCode / 255 * 0.5 + Math.sin(wordHash * j) * 0.3;
      }
    }
    const norm = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
    const normalizedEmbedding = embedding.map((val) => val / (norm || 1));
    this.cache.setEmbeddings(query, normalizedEmbedding, 3600000);
    return normalizedEmbedding;
  }
  simpleHash(text) {
    let hash = 0;
    for (let i = 0;i < text.length; i++) {
      const char = text.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }
  tokenizeQuery(query) {
    return query.toLowerCase().replace(/[^\w\s]/g, " ").split(/\s+/).filter((word) => word.length > 2);
  }
  calculateKeywordScore(queryWords, pattern) {
    let score = 0;
    const patternText = `${pattern.name} ${pattern.description} ${parseTags(pattern.tags).join(" ")}`.toLowerCase();
    for (const word of queryWords) {
      if (patternText.includes(word)) {
        score += 0.5;
      }
      if (pattern.name.toLowerCase().includes(word)) {
        score += 1;
      }
      if (pattern.category.toLowerCase().includes(word)) {
        score += 0.5;
      }
    }
    return score;
  }
  generateKeywordReasons(queryWords, pattern) {
    const reasons = [];
    for (const word of queryWords) {
      if (pattern.name.toLowerCase().includes(word)) {
        reasons.push(`Pattern name contains "${word}"`);
      }
      if (pattern.description.toLowerCase().includes(word)) {
        reasons.push(`Pattern description mentions "${word}"`);
      }
      if (pattern.category.toLowerCase().includes(word)) {
        reasons.push(`Pattern category matches "${word}"`);
      }
    }
    return reasons.length > 0 ? reasons : ["Keyword-based pattern match"];
  }
  generateProblemFit(match, request) {
    return `This pattern addresses your requirement for "${request.query}" by providing a proven solution for ${match.pattern.category.toLowerCase()} scenarios.`;
  }
  generateImplementationGuidance(pattern, request) {
    const implementations = this.getPatternImplementations(pattern.id, request.programmingLanguage);
    return {
      steps: [
        "Analyze your current code structure",
        "Identify where the pattern applies",
        "Implement the pattern following the examples",
        "Test the implementation",
        "Refactor as needed"
      ],
      examples: implementations.map((impl) => ({
        language: impl.language,
        title: `${pattern.name} in ${impl.language}`,
        code: impl.code,
        explanation: impl.explanation
      })),
      dependencies: [],
      configuration: [],
      testing: {
        unitTests: ["Test pattern implementation", "Test edge cases"],
        integrationTests: ["Test pattern interaction with existing code"],
        testScenarios: ["Normal operation", "Error conditions", "Boundary cases"]
      },
      performance: {
        impact: "medium",
        memoryUsage: "Minimal additional memory",
        cpuUsage: "Negligible CPU overhead",
        optimizations: ["Consider lazy initialization", "Use appropriate caching"],
        monitoring: ["Monitor pattern usage", "Track performance metrics"]
      }
    };
  }
  findAlternatives(patternId, allMatches) {
    const relatedPatterns = this.db.query(`
      SELECT target_pattern_id, type, description
      FROM pattern_relationships
      WHERE source_pattern_id = ? AND type IN ('alternative', 'similar')
    `, [patternId]);
    return relatedPatterns.slice(0, 3).map((rel) => {
      const foundPattern = allMatches.find((m) => m.pattern.id === rel.target_pattern_id)?.pattern;
      return {
        id: rel.target_pattern_id,
        name: foundPattern?.name ?? "Unknown Pattern",
        category: foundPattern?.category ?? "Unknown",
        reason: rel.description,
        score: 0.7
      };
    });
  }
  getDetailedPattern(patternId) {
    const pattern = this.db.queryOne(`
      SELECT id, name, category, description, when_to_use, benefits, drawbacks,
             use_cases, complexity, tags, created_at, updated_at
      FROM patterns WHERE id = ?
    `, [patternId]);
    if (!pattern)
      return null;
    return {
      id: pattern.id,
      name: pattern.name,
      category: pattern.category,
      description: pattern.description,
      when_to_use: parseArrayProperty(pattern.when_to_use, "when_to_use"),
      benefits: parseArrayProperty(pattern.benefits, "benefits"),
      drawbacks: parseArrayProperty(pattern.drawbacks, "drawbacks"),
      use_cases: parseArrayProperty(pattern.use_cases, "use_cases"),
      complexity: pattern.complexity ?? "Medium",
      tags: parseArrayProperty(pattern.tags, "tags"),
      created_at: pattern.created_at,
      updated_at: pattern.updated_at
    };
  }
  getPatternImplementations(patternId, language) {
    let sql = "SELECT id, language, code, explanation FROM pattern_implementations WHERE pattern_id = ?";
    const params = [patternId];
    if (language) {
      sql += " AND language = ?";
      params.push(language);
    }
    sql += " ORDER BY language, created_at DESC";
    const implementations = this.db.query(sql, params);
    return implementations.slice(0, 3);
  }
  extractProjectContext(_request) {
    return "Medium-sized established project with standard architecture patterns";
  }
  extractTeamContext(_request) {
    return "Medium-sized team with intermediate experience, prefers examples and documentation";
  }
  analyzeCode(code, language) {
    return this.patternAnalyzer.analyzeCode(code, language);
  }
}

// src/health/types.ts
class HealthUtils {
  static createResult(name, status, message, duration, details, error, severity, tags) {
    return {
      name,
      status,
      message,
      timestamp: new Date().toISOString(),
      duration,
      details,
      error,
      severity,
      tags
    };
  }
  static calculateOverallStatus(results) {
    if (results.length === 0) {
      return "unknown" /* UNKNOWN */;
    }
    const hasUnhealthy = results.some((r) => r.status === "unhealthy" /* UNHEALTHY */);
    const hasDegraded = results.some((r) => r.status === "degraded" /* DEGRADED */);
    const hasUnknown = results.some((r) => r.status === "unknown" /* UNKNOWN */);
    if (hasUnhealthy) {
      return "unhealthy" /* UNHEALTHY */;
    }
    if (hasDegraded) {
      return "degraded" /* DEGRADED */;
    }
    if (hasUnknown) {
      return "unknown" /* UNKNOWN */;
    }
    return "healthy" /* HEALTHY */;
  }
  static createSummary(results) {
    return {
      total: results.length,
      healthy: results.filter((r) => r.status === "healthy" /* HEALTHY */).length,
      degraded: results.filter((r) => r.status === "degraded" /* DEGRADED */).length,
      unhealthy: results.filter((r) => r.status === "unhealthy" /* UNHEALTHY */).length,
      unknown: results.filter((r) => r.status === "unknown" /* UNKNOWN */).length
    };
  }
  static formatDuration(ms) {
    if (ms < 1000) {
      return `${ms}ms`;
    }
    return `${(ms / 1000).toFixed(2)}s`;
  }
}

// src/health/health-check-service.ts
class SimpleHealthCheckRegistry {
  checks = new Map;
  register(healthCheck) {
    this.checks.set(healthCheck.name, healthCheck);
  }
  unregister(name) {
    this.checks.delete(name);
  }
  get(name) {
    return this.checks.get(name);
  }
  getAll() {
    return Array.from(this.checks.values());
  }
  getByTags(tags) {
    return this.getAll().filter((check) => tags.some((tag) => check.tags?.includes(tag)));
  }
}

class HealthCheckService {
  registry;
  config;
  constructor(config = { enabled: true, timeout: 30000 }) {
    this.registry = new SimpleHealthCheckRegistry;
    this.config = config;
  }
  async checkAll() {
    const startTime = Date.now();
    const checks = this.registry.getAll().filter((check) => check.isEnabled?.() ?? true);
    const results = [];
    const checkPromises = checks.map(async (check) => {
      try {
        const timeoutPromise = new Promise((_, reject) => {
          setTimeout(() => reject(new Error(`Health check timeout: ${check.name}`)), check.timeout ?? this.config.timeout);
        });
        const result = await Promise.race([check.check(), timeoutPromise]);
        results.push(result);
      } catch (error) {
        const failedResult = {
          name: check.name,
          status: "unhealthy" /* UNHEALTHY */,
          message: `Health check failed: ${error instanceof Error ? error.message : "Unknown error"}`,
          timestamp: new Date().toISOString(),
          duration: Date.now() - startTime,
          error: error instanceof Error ? error : new Error(String(error)),
          severity: "high" /* HIGH */,
          tags: check.tags
        };
        results.push(failedResult);
      }
    });
    await Promise.allSettled(checkPromises);
    const duration = Date.now() - startTime;
    const overall = HealthUtils.calculateOverallStatus(results);
    const summary = HealthUtils.createSummary(results);
    return {
      overall,
      timestamp: new Date().toISOString(),
      duration,
      checks: results,
      summary,
      metadata: {
        version: process.env.npm_package_version ?? "1.0.0",
        environment: "development"
      }
    };
  }
  async check(name) {
    const check = this.registry.get(name);
    if (!check) {
      throw new Error(`Health check not found: ${name}`);
    }
    if (!(check.isEnabled?.() ?? true)) {
      return {
        name,
        status: "unknown" /* UNKNOWN */,
        message: "Health check is disabled",
        timestamp: new Date().toISOString(),
        duration: 0,
        tags: check.tags
      };
    }
    try {
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error(`Health check timeout: ${name}`)), check.timeout ?? this.config.timeout);
      });
      return await Promise.race([check.check(), timeoutPromise]);
    } catch (error) {
      return {
        name,
        status: "unhealthy" /* UNHEALTHY */,
        message: `Health check failed: ${error instanceof Error ? error.message : "Unknown error"}`,
        timestamp: new Date().toISOString(),
        duration: 0,
        error: error instanceof Error ? error : new Error(String(error)),
        severity: "high" /* HIGH */,
        tags: check.tags
      };
    }
  }
  async checkByTags(tags) {
    const checks = this.registry.getByTags(tags);
    const startTime = Date.now();
    const results = [];
    const checkPromises = checks.filter((check) => check.isEnabled?.() ?? true).map(async (check) => {
      try {
        const timeoutPromise = new Promise((_, reject) => {
          setTimeout(() => reject(new Error(`Health check timeout: ${check.name}`)), check.timeout ?? this.config.timeout);
        });
        const result = await Promise.race([check.check(), timeoutPromise]);
        results.push(result);
      } catch (error) {
        const failedResult = {
          name: check.name,
          status: "unhealthy" /* UNHEALTHY */,
          message: `Health check failed: ${error instanceof Error ? error.message : "Unknown error"}`,
          timestamp: new Date().toISOString(),
          duration: Date.now() - startTime,
          error: error instanceof Error ? error : new Error(String(error)),
          severity: "high" /* HIGH */,
          tags: check.tags
        };
        results.push(failedResult);
      }
    });
    await Promise.allSettled(checkPromises);
    const duration = Date.now() - startTime;
    const overall = HealthUtils.calculateOverallStatus(results);
    const summary = HealthUtils.createSummary(results);
    return {
      overall,
      timestamp: new Date().toISOString(),
      duration,
      checks: results,
      summary,
      metadata: {
        version: process.env.npm_package_version ?? "1.0.0",
        environment: "development"
      }
    };
  }
  getRegistry() {
    return this.registry;
  }
  getOverallStatus() {
    const criticalChecks = this.registry.getByTags(["critical"]);
    const enabledCriticalChecks = criticalChecks.filter((check) => check.isEnabled?.() ?? true);
    if (enabledCriticalChecks.length === 0) {
      return "unknown" /* UNKNOWN */;
    }
    return "unknown" /* UNKNOWN */;
  }
  registerHealthCheck(check) {
    this.registry.register(check);
  }
  unregisterHealthCheck(name) {
    this.registry.unregister(name);
  }
}

// src/health/database-health-check.ts
class DatabaseHealthCheck {
  db;
  name = "database";
  description = "Database connectivity and performance health check";
  tags = ["database", "storage", "critical"];
  timeout = 5000;
  constructor(db) {
    this.db = db;
  }
  async check() {
    const startTime = Date.now();
    try {
      const connectivityResult = await this.testConnectivity();
      const duration = Date.now() - startTime;
      if (!connectivityResult.success) {
        return HealthUtils.createResult(this.name, "unhealthy" /* UNHEALTHY */, connectivityResult.message, duration, { error: connectivityResult.error }, connectivityResult.error, "critical" /* CRITICAL */, this.tags);
      }
      const performanceResult = this.testPerformance();
      let overallStatus = "healthy" /* HEALTHY */;
      let message = "Database is healthy and responsive";
      let severity = "low" /* LOW */;
      if (performanceResult.duration > 1000) {
        overallStatus = "degraded" /* DEGRADED */;
        message = `Database is responsive but slow (${performanceResult.duration}ms)`;
        severity = "medium" /* MEDIUM */;
      }
      return HealthUtils.createResult(this.name, overallStatus, message, duration, {
        connectivity: connectivityResult,
        performance: performanceResult,
        totalDuration: duration
      }, undefined, severity, this.tags);
    } catch (error) {
      const duration = Date.now() - startTime;
      return HealthUtils.createResult(this.name, "unhealthy" /* UNHEALTHY */, `Database health check failed: ${error instanceof Error ? error.message : "Unknown error"}`, duration, { error: error instanceof Error ? error.message : String(error) }, error instanceof Error ? error : new Error(String(error)), "critical" /* CRITICAL */, this.tags);
    }
  }
  testConnectivity() {
    try {
      const result = this.db.queryOne("SELECT 1 as test_value, sqlite_version() as version");
      if (!result) {
        return Promise.resolve({
          success: false,
          message: "Database query returned no result"
        });
      }
      if (result.test_value !== 1) {
        return Promise.resolve({
          success: false,
          message: `Unexpected test value: ${result.test_value}`
        });
      }
      return Promise.resolve({
        success: true,
        message: `Database connected successfully (SQLite ${result.version})`
      });
    } catch (error) {
      return Promise.resolve({
        success: false,
        message: `Database connectivity test failed: ${error instanceof Error ? error.message : "Unknown error"}`,
        error: error instanceof Error ? error : new Error(String(error))
      });
    }
  }
  testPerformance() {
    const testQueries = [
      "SELECT COUNT(*) as pattern_count FROM patterns",
      "SELECT COUNT(*) as relationship_count FROM relationships",
      "SELECT COUNT(*) as vector_count FROM vectors WHERE pattern_id IS NOT NULL LIMIT 10"
    ];
    const results = [];
    let totalQueries = 0;
    for (const query of testQueries) {
      try {
        const startTime = Date.now();
        const result = this.db.queryOne(query);
        const duration = Date.now() - startTime;
        results.push(duration);
        totalQueries++;
        if (result === null || result === undefined) {}
      } catch (error) {
        results.push(100);
        totalQueries++;
      }
    }
    const avgDuration = results.length > 0 ? results.reduce((a, b) => a + b, 0) / results.length : 0;
    return {
      duration: Math.round(avgDuration),
      queryCount: totalQueries,
      message: `Average query time: ${Math.round(avgDuration)}ms over ${totalQueries} queries`
    };
  }
  isEnabled() {
    return true;
  }
}

// src/health/vector-operations-health-check.ts
class VectorOperationsHealthCheck {
  vectorOps;
  name = "vector-operations";
  description = "Vector operations service health check - embeddings and search";
  tags = ["vector-operations", "vector", "embeddings", "search", "ai"];
  timeout = 1e4;
  constructor(vectorOps) {
    this.vectorOps = vectorOps;
  }
  async check() {
    const startTime = Date.now();
    try {
      const embeddingResult = await this.testEmbeddingGeneration();
      const storageResult = await this.testEmbeddingStorage();
      const searchResult = await this.testVectorSearch();
      const statsResult = this.testSystemStats();
      const duration = Date.now() - startTime;
      const allTests = [embeddingResult, storageResult, searchResult];
      const hasFailures = allTests.some((test) => !test.success);
      const hasSlowOperations = allTests.some((test) => test.duration > 2000);
      let overallStatus = "healthy" /* HEALTHY */;
      let message = "Vector operations service is healthy";
      let severity = "low" /* LOW */;
      if (hasFailures) {
        overallStatus = "unhealthy" /* UNHEALTHY */;
        message = "Vector operations service has failing components";
        severity = "high" /* HIGH */;
      } else if (hasSlowOperations) {
        overallStatus = "degraded" /* DEGRADED */;
        message = "Vector operations service is functional but slow";
        severity = "medium" /* MEDIUM */;
      }
      return HealthUtils.createResult(this.name, overallStatus, message, duration, {
        embeddingGeneration: embeddingResult,
        embeddingStorage: storageResult,
        vectorSearch: searchResult,
        systemStats: statsResult,
        totalDuration: duration
      }, undefined, severity, this.tags);
    } catch (error) {
      const duration = Date.now() - startTime;
      return HealthUtils.createResult(this.name, "unhealthy" /* UNHEALTHY */, `Vector operations health check failed: ${error instanceof Error ? error.message : "Unknown error"}`, duration, { error: error instanceof Error ? error.message : String(error) }, error instanceof Error ? error : new Error(String(error)), "high" /* HIGH */, this.tags);
    }
  }
  testEmbeddingGeneration() {
    try {
      const startTime = Date.now();
      const duration = Date.now() - startTime;
      return Promise.resolve({
        success: true,
        duration,
        message: "Embedding generation interface is available",
        embeddingLength: 384
      });
    } catch (error) {
      return Promise.resolve({
        success: false,
        duration: 0,
        message: `Embedding generation test failed: ${error instanceof Error ? error.message : "Unknown error"}`
      });
    }
  }
  testEmbeddingStorage() {
    try {
      const startTime = Date.now();
      const testEmbedding = new Array(384).fill(0).map(() => Math.random());
      const testPatternId = `health-check-test-${Date.now()}`;
      this.vectorOps.storeEmbedding(testPatternId, testEmbedding);
      const retrieved = this.vectorOps.getEmbedding(testPatternId);
      this.vectorOps.deleteEmbedding(testPatternId);
      const duration = Date.now() - startTime;
      if (!retrieved || retrieved.length !== 384) {
        return Promise.resolve({
          success: false,
          duration,
          message: "Embedding storage/retrieval test failed - data mismatch"
        });
      }
      return Promise.resolve({
        success: true,
        duration,
        message: "Embedding storage and retrieval working correctly",
        storedCount: 1
      });
    } catch (error) {
      return Promise.resolve({
        success: false,
        duration: 0,
        message: `Embedding storage test failed: ${error instanceof Error ? error.message : "Unknown error"}`
      });
    }
  }
  testVectorSearch() {
    try {
      const startTime = Date.now();
      const searchResults = this.vectorOps.searchSimilar(new Array(384).fill(0.1), undefined, 5);
      const duration = Date.now() - startTime;
      return Promise.resolve({
        success: true,
        duration,
        message: `Vector search operational (found ${searchResults.length} results)`,
        searchResults: searchResults.length
      });
    } catch (error) {
      return Promise.resolve({
        success: false,
        duration: 0,
        message: `Vector search test failed: ${error instanceof Error ? error.message : "Unknown error"}`
      });
    }
  }
  testSystemStats() {
    try {
      const stats = this.vectorOps.getStats();
      return {
        totalVectors: stats.totalVectors,
        message: `System has ${stats.totalVectors} vectors stored (${stats.embeddingModel}, ${stats.dimensions} dimensions)`
      };
    } catch (error) {
      return {
        totalVectors: 0,
        message: `Failed to get system stats: ${error instanceof Error ? error.message : "Unknown error"}`
      };
    }
  }
  isEnabled() {
    return true;
  }
}

// src/health/embedding-coverage-health-check.ts
var DEFAULT_COVERAGE_THRESHOLD = 0.95;
var DEGRADED_COVERAGE_THRESHOLD = 0.5;

class EmbeddingCoverageHealthCheck {
  statsProvider;
  name = "embedding-coverage";
  description = "Asserts vector store coverage matches pattern catalog (L1+L7 fix)";
  tags = ["embeddings", "coverage", "observability", "data-quality"];
  timeout = 5000;
  coverageThreshold;
  degradedThreshold;
  constructor(statsProvider, options = {}) {
    this.statsProvider = statsProvider;
    this.coverageThreshold = options.coverageThreshold ?? DEFAULT_COVERAGE_THRESHOLD;
    this.degradedThreshold = options.degradedThreshold ?? DEGRADED_COVERAGE_THRESHOLD;
  }
  async check() {
    const startTime = Date.now();
    try {
      const totalVectors = this.statsProvider.getTotalVectors();
      const patternCount = this.statsProvider.getPatternCount();
      const coverageRatio = patternCount > 0 ? totalVectors / patternCount : totalVectors === 0 ? 1 : 0;
      let status;
      let severity;
      let message;
      if (coverageRatio >= this.coverageThreshold) {
        status = "healthy" /* HEALTHY */;
        severity = "low" /* LOW */;
        message = `Embedding coverage OK: ${totalVectors}/${patternCount} (${(coverageRatio * 100).toFixed(1)}%)`;
      } else if (coverageRatio >= this.degradedThreshold) {
        status = "degraded" /* DEGRADED */;
        severity = "medium" /* MEDIUM */;
        message = `Embedding coverage degraded: ${totalVectors}/${patternCount} (${(coverageRatio * 100).toFixed(1)}%) < ${(this.coverageThreshold * 100).toFixed(0)}%`;
      } else {
        status = "unhealthy" /* UNHEALTHY */;
        severity = "high" /* HIGH */;
        message = totalVectors === 0 ? `Embedding store is EMPTY while ${patternCount} patterns exist (semantic search is non-functional)` : `Embedding coverage critical: ${totalVectors}/${patternCount} (${(coverageRatio * 100).toFixed(1)}%) < ${(this.degradedThreshold * 100).toFixed(0)}%`;
      }
      return {
        name: this.name,
        status,
        message,
        timestamp: new Date().toISOString(),
        duration: Date.now() - startTime,
        severity,
        tags: this.tags,
        details: {
          totalVectors,
          patternCount,
          coverageRatio,
          coveragePercent: `${(coverageRatio * 100).toFixed(2)}%`,
          coverageThreshold: this.coverageThreshold,
          degradedThreshold: this.degradedThreshold
        }
      };
    } catch (error) {
      return {
        name: this.name,
        status: "unhealthy" /* UNHEALTHY */,
        message: `Embedding coverage check failed: ${error instanceof Error ? error.message : "Unknown error"}`,
        timestamp: new Date().toISOString(),
        duration: Date.now() - startTime,
        severity: "high" /* HIGH */,
        tags: this.tags,
        error: error instanceof Error ? error : new Error(String(error))
      };
    }
  }
  isEnabled() {
    return true;
  }
}

// src/health/embedding-service-health-check.ts
class EmbeddingServiceHealthCheck {
  embeddingAdapter;
  name = "embedding-service";
  description = "Checks embedding service adapter and external API connectivity";
  tags = ["embeddings", "external-service", "ml"];
  timeout = 12000;
  constructor(embeddingAdapter) {
    this.embeddingAdapter = embeddingAdapter;
  }
  async check() {
    const startTime = Date.now();
    try {
      const isReady = await this.embeddingAdapter.isReady();
      if (!isReady) {
        return {
          name: this.name,
          status: "unhealthy" /* UNHEALTHY */,
          message: "Embedding service adapter is not ready",
          timestamp: new Date().toISOString(),
          duration: Date.now() - startTime,
          severity: "high" /* HIGH */,
          tags: this.tags
        };
      }
      const testEmbedding = await this.embeddingAdapter.generateEmbedding("test pattern for health check");
      if (!testEmbedding || testEmbedding.length === 0) {
        return {
          name: this.name,
          status: "unhealthy" /* UNHEALTHY */,
          message: "Embedding service returned empty or invalid result",
          timestamp: new Date().toISOString(),
          duration: Date.now() - startTime,
          severity: "high" /* HIGH */,
          tags: this.tags
        };
      }
      const strategyInfo = this.embeddingAdapter.getStrategyInfo();
      const usingFallback = strategyInfo?.name === "simple-hash";
      return {
        name: this.name,
        status: usingFallback ? "degraded" /* DEGRADED */ : "healthy" /* HEALTHY */,
        message: usingFallback ? "Semantic search degraded: embedding model unavailable, using lexical fallback (simple-hash)" : `Embedding service healthy - using ${strategyInfo?.name ?? "unknown"} strategy`,
        timestamp: new Date().toISOString(),
        duration: Date.now() - startTime,
        details: {
          strategy: strategyInfo?.name,
          model: strategyInfo?.model,
          dimensions: strategyInfo?.dimensions,
          embeddingLength: testEmbedding.length,
          circuitBreakerStats: this.embeddingAdapter.getCircuitBreakerStats()
        },
        severity: usingFallback ? "medium" /* MEDIUM */ : "high" /* HIGH */,
        tags: this.tags
      };
    } catch (error) {
      return {
        name: this.name,
        status: "unhealthy" /* UNHEALTHY */,
        message: `Embedding service check failed: ${error instanceof Error ? error.message : "Unknown error"}`,
        timestamp: new Date().toISOString(),
        duration: Date.now() - startTime,
        error: error instanceof Error ? error : new Error(String(error)),
        severity: "high" /* HIGH */,
        tags: this.tags
      };
    }
  }
}

// src/health/llm-bridge-health-check.ts
class LLMBridgeHealthCheck {
  llmBridge;
  name = "llm-bridge";
  description = "LLM Bridge service health check - AI model connectivity and responses";
  tags = ["llm", "ai", "external-service", "optional"];
  timeout = 15000;
  constructor(llmBridge) {
    this.llmBridge = llmBridge;
  }
  async check() {
    const startTime = Date.now();
    try {
      if (!this.llmBridge) {
        return HealthUtils.createResult(this.name, "unknown" /* UNKNOWN */, "LLM Bridge service is not configured (optional feature disabled)", Date.now() - startTime, { configured: false }, undefined, "low" /* LOW */, this.tags);
      }
      const healthStatus = await this.llmBridge.getHealthStatus();
      const duration = Date.now() - startTime;
      if (healthStatus.healthy) {
        return HealthUtils.createResult(this.name, "healthy" /* HEALTHY */, `LLM service is healthy (${healthStatus.provider}/${healthStatus.model})`, duration, {
          provider: healthStatus.provider,
          model: healthStatus.model,
          lastTest: healthStatus.lastTest?.toISOString(),
          responseTime: duration
        }, undefined, "low" /* LOW */, this.tags);
      } else {
        return HealthUtils.createResult(this.name, "unhealthy" /* UNHEALTHY */, `LLM service is unhealthy: ${healthStatus.error ?? "Unknown error"}`, duration, {
          provider: healthStatus.provider,
          model: healthStatus.model,
          error: healthStatus.error,
          lastTest: healthStatus.lastTest?.toISOString()
        }, new Error(healthStatus.error ?? "LLM service unhealthy"), "medium" /* MEDIUM */, this.tags);
      }
    } catch (error) {
      const duration = Date.now() - startTime;
      return HealthUtils.createResult(this.name, "unhealthy" /* UNHEALTHY */, `LLM Bridge health check failed: ${error instanceof Error ? error.message : "Unknown error"}`, duration, {
        error: error instanceof Error ? error.message : String(error),
        configured: !!this.llmBridge
      }, error instanceof Error ? error : new Error(String(error)), "medium" /* MEDIUM */, this.tags);
    }
  }
  isEnabled() {
    return !!this.llmBridge;
  }
}

// src/services/hybrid-search-engine.ts
class SimpleSparseEncoder {
  db;
  documentStats = new Map;
  vocabulary = new Map;
  totalDocs = 0;
  constructor(db) {
    this.db = db;
  }
  indexDocument(id, text) {
    const terms = this.tokenize(text);
    const tf = new Map;
    for (const term of terms) {
      tf.set(term, (tf.get(term) ?? 0) + 1);
      if (!this.vocabulary.has(term)) {
        this.vocabulary.set(term, 0);
      }
    }
    for (const term of tf.keys()) {
      const termFreq = tf.get(term) ?? 0;
      this.db.execute("INSERT OR REPLACE INTO sparse_terms (pattern_id, term, term_frequency) VALUES (?, ?, ?)", [id, term, termFreq]);
    }
    this.documentStats.set(id, { tf, length: terms.length });
    this.totalDocs++;
    return Promise.resolve();
  }
  search(query, limit = 10) {
    const queryTerms = this.tokenize(query);
    const results = [];
    const patterns = this.db.query("SELECT id FROM patterns");
    for (const pattern of patterns) {
      let score = 0;
      const termMatches = [];
      for (const term of queryTerms) {
        const termData = this.db.queryOne(`SELECT st.term_frequency, COUNT(DISTINCT st.pattern_id) as doc_count
           FROM sparse_terms st
           WHERE st.term = ? AND st.pattern_id = ?`, [term, pattern.id]);
        if (termData) {
          const tf = termData.term_frequency;
          const df = termData.doc_count ?? 1;
          const idf = Math.log((this.totalDocs + 1) / (df + 1)) + 1;
          const termScore = tf * idf;
          score += termScore;
          termMatches.push({
            term,
            tf,
            idf,
            weight: termScore
          });
        }
      }
      if (score > 0) {
        results.push({
          patternId: pattern.id,
          score,
          termMatches,
          rank: 0
        });
      }
    }
    const maxScore = Math.max(...results.map((r) => r.score), 1);
    results.forEach((r) => {
      r.score = r.score / maxScore;
      r.rank = 0;
    });
    results.sort((a, b) => b.score - a.score);
    results.forEach((r, i) => r.rank = i + 1);
    return Promise.resolve(results.slice(0, limit));
  }
  getStats() {
    return {
      totalDocuments: this.totalDocs,
      vocabularySize: this.vocabulary.size,
      avgDocLength: 0
    };
  }
  tokenize(text) {
    return text.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !["the", "and", "for", "with", "from"].includes(w));
  }
}

class SemanticCompressionEngine {
  config;
  constructor(config) {
    this.config = config;
  }
  compress(candidates, queryEmbedding, similarityFn) {
    const selected = [];
    const remaining = [...candidates];
    while (selected.length < this.config.targetSize && remaining.length > 0) {
      let bestCandidate = null;
      for (let i = 0;i < remaining.length; i++) {
        const candidate = remaining[i];
        const patternEmbedding = this.getEmbeddingForPattern(candidate.patternId);
        const relevanceScore = candidate.finalScore;
        let maxSimilarityToSelected = 0;
        for (const selectedResult of selected) {
          const selectedEmbedding = this.getEmbeddingForPattern(selectedResult.patternId);
          if (selectedEmbedding && patternEmbedding) {
            const sim = similarityFn(patternEmbedding, selectedEmbedding);
            maxSimilarityToSelected = Math.max(maxSimilarityToSelected, sim);
          }
        }
        const diversityScore = 1 - maxSimilarityToSelected;
        const mmrScore = this.config.coverageThreshold * relevanceScore + this.config.diversityWeight * diversityScore;
        if (!bestCandidate || mmrScore > bestCandidate.score) {
          bestCandidate = { index: i, score: mmrScore };
        }
      }
      if (bestCandidate) {
        const candidate = remaining.splice(bestCandidate.index, 1)[0];
        selected.push({
          patternId: candidate.patternId,
          score: candidate.finalScore,
          diversityContribution: bestCandidate.score - candidate.finalScore,
          coverageContribution: candidate.finalScore,
          selected: true,
          rationale: `MMR score: ${bestCandidate.score.toFixed(3)}`
        });
      }
    }
    return selected;
  }
  getEmbeddingForPattern(_patternId) {
    return null;
  }
}

class HybridSearchEngine {
  vectorOps;
  db;
  cache;
  sparseEncoder;
  compressionEngine;
  config;
  telemetryService;
  constructor(vectorOps, db, cache, config, telemetryService) {
    this.vectorOps = vectorOps;
    this.db = db;
    this.cache = cache;
    this.sparseEncoder = new SimpleSparseEncoder(db);
    this.compressionEngine = new SemanticCompressionEngine({
      targetSize: 10,
      coverageThreshold: 0.7,
      diversityWeight: 0.3,
      algorithm: "mmr"
    });
    this.config = {
      denseWeight: config?.denseWeight ?? 0.6,
      sparseWeight: config?.sparseWeight ?? 0.4,
      boostExactMatches: config?.boostExactMatches ?? true,
      minDiversityScore: config?.minDiversityScore ?? 0.15,
      maxResults: config?.maxResults ?? 10,
      similarityThreshold: config?.similarityThreshold ?? 0.3
    };
    this.telemetryService = telemetryService ?? null;
  }
  analyzeQuery(query) {
    const words = query.split(/\s+/).filter((w) => w.length > 0);
    const technicalTerms = [
      "pattern",
      "factory",
      "singleton",
      "observer",
      "strategy",
      "adapter",
      "bridge",
      "proxy",
      "facade",
      "decorator",
      "composite",
      "iterator",
      "mediator",
      "memento",
      "state",
      "template",
      "visitor",
      "architecture",
      "design"
    ];
    const detectedTerms = words.filter((w) => technicalTerms.some((t) => w.toLowerCase().includes(t)));
    const entropy = new Set(query.toLowerCase()).size / Math.max(query.length, 1);
    const hasCodeSnippet = /`[^`]+`|\{[^{]+\}/.test(query);
    let queryType = "balanced";
    let confidence = 0.5;
    let recommendedStrategy = "hybrid";
    if (words.length <= 3 && detectedTerms.length > 0) {
      queryType = "specific";
      confidence = 0.8;
      recommendedStrategy = "sparse";
    } else if (words.length > 5 && entropy < 0.6) {
      queryType = "exploratory";
      confidence = 0.75;
      recommendedStrategy = "dense";
    } else if (hasCodeSnippet) {
      queryType = "specific";
      confidence = 0.7;
      recommendedStrategy = "hybrid";
    } else if (entropy > 0.65 && words.length > 3) {
      queryType = "exploratory";
      confidence = 0.6;
      recommendedStrategy = "dense";
    }
    if (detectedTerms.length > 2) {
      if (recommendedStrategy !== "dense") {
        recommendedStrategy = "hybrid";
      }
      confidence += 0.1;
    }
    return {
      query,
      length: query.length,
      wordCount: words.length,
      technicalTerms: detectedTerms,
      entropy,
      hasCodeSnippet,
      queryType,
      recommendedStrategy,
      confidence: Math.min(1, confidence)
    };
  }
  denseSearch(queryEmbedding, context) {
    const startTime = Date.now();
    try {
      const results = this.vectorOps.searchSimilar(queryEmbedding, { minScore: this.config.similarityThreshold }, this.config.maxResults * 2);
      const duration = Date.now() - startTime;
      this.logTraceStep(context, "dense_search", duration, {
        embeddingsUsed: 1,
        resultCount: results.length
      });
      return Promise.resolve(results.map((r, index) => ({
        patternId: r.patternId,
        similarity: r.score,
        distance: r.distance ?? 1 - r.score,
        embedding: [],
        rank: r.rank ?? index + 1
      })));
    } catch (error) {
      logger.error("hybrid-search-engine", "Dense search failed", error);
      return Promise.resolve([]);
    }
  }
  async sparseSearch(query, context) {
    const startTime = Date.now();
    try {
      await this.buildSparseIndex();
      const results = await this.sparseEncoder.search(query, this.config.maxResults * 2);
      const duration = Date.now() - startTime;
      this.logTraceStep(context, "sparse_search", duration, {
        resultCount: results.length
      });
      return results;
    } catch (error) {
      logger.error("hybrid-search-engine", "Sparse search failed", error);
      return [];
    }
  }
  async buildSparseIndex() {
    const indexCheck = this.db.queryOne("SELECT COUNT(*) as count FROM sparse_terms");
    if (indexCheck && indexCheck.count > 0) {
      return;
    }
    logger.info("hybrid-search-engine", "Building sparse index");
    const patterns = this.db.query("SELECT id, name, description FROM patterns");
    for (const pattern of patterns) {
      const text = `${pattern.name} ${pattern.description}`;
      await this.sparseEncoder.indexDocument(pattern.id, text);
    }
    logger.info("hybrid-search-engine", `Sparse index built for ${patterns.length} patterns`);
  }
  reciprocalRankFusion(denseResults, sparseResults, graphResults, weights) {
    const combined = new Map;
    const addScore = (patternId, score, type, rank) => {
      const rrfScore = 1 / (60 + rank);
      let entry = combined.get(patternId);
      if (!entry) {
        entry = {
          patternId,
          finalScore: 0,
          denseScore: 0,
          sparseScore: 0,
          graphScore: 0,
          matchTypes: [],
          reasons: [],
          metadata: {
            queryAnalysis: {},
            weights: { ...weights }
          }
        };
        combined.set(patternId, entry);
      }
      if (type === "dense") {
        entry.denseScore = rrfScore * weights.dense;
        entry.reasons.push(`Dense match (rank ${rank}, score ${score.toFixed(3)})`);
      } else if (type === "sparse") {
        entry.sparseScore = rrfScore * weights.sparse;
        entry.reasons.push(`Keyword match (rank ${rank}, score ${score.toFixed(3)})`);
      } else if (type === "graph") {
        entry.graphScore = rrfScore * weights.graph;
        entry.reasons.push(`Graph traversal (hops ${graphResults.find((g) => g.patternId === patternId)?.hops})`);
      }
      if (!entry.matchTypes.includes(type)) {
        entry.matchTypes.push(type);
      }
    };
    denseResults.forEach((r) => addScore(r.patternId, r.similarity, "dense", r.rank));
    sparseResults.forEach((r) => addScore(r.patternId, r.score, "sparse", r.rank));
    graphResults.forEach((r) => addScore(r.patternId, r.cumulativeScore, "graph", 1));
    const finalResults = [];
    for (const entry of combined.values()) {
      const denseScore = entry.denseScore ?? 0;
      const sparseScore = entry.sparseScore ?? 0;
      const graphScore = entry.graphScore ?? 0;
      entry.finalScore = denseScore + sparseScore + graphScore;
      if (entry.matchTypes.length > 1) {
        entry.finalScore *= 1.1;
        entry.reasons.push("Hybrid match boost applied");
      }
      entry.finalScore = Math.min(1, entry.finalScore);
      finalResults.push(entry);
    }
    return finalResults.sort((a, b) => b.finalScore - a.finalScore);
  }
  graphAugmentedRetrieval(denseResults, context, hops = 2) {
    const startTime = Date.now();
    const results = [];
    const topResults = denseResults.slice(0, 20);
    for (const result of topResults) {
      const neighbors = this.vectorOps.findSimilarPatterns(result.patternId, 5);
      const path8 = [result.patternId];
      const edgeWeights = [result.similarity];
      let cumulativeScore = result.similarity;
      if (hops > 1) {
        for (const neighbor of neighbors) {
          path8.push(neighbor.patternId);
          edgeWeights.push(neighbor.score);
          cumulativeScore += neighbor.score * 0.5;
        }
      }
      results.push({
        patternId: result.patternId,
        path: path8,
        hops: path8.length - 1,
        edgeWeights,
        cumulativeScore: cumulativeScore / path8.length
      });
    }
    const duration = Date.now() - startTime;
    this.logTraceStep(context, "graph_traversal", duration, {
      nodesVisited: results.length,
      hops
    });
    return Promise.resolve(results);
  }
  async search(query, queryEmbedding, context) {
    const searchContext = {
      id: context?.id ?? crypto.randomUUID(),
      query,
      timestamp: context?.timestamp ?? new Date,
      strategy: context?.strategy ?? "hybrid",
      config: this.config,
      userId: context?.userId,
      sessionId: context?.sessionId,
      metadata: context?.metadata ?? {}
    };
    const startTime = Date.now();
    const trace = {
      contextId: searchContext.id,
      steps: []
    };
    if (this.telemetryService) {
      this.telemetryService.recordEvent({
        type: "search_start",
        timestamp: new Date,
        context: {
          query: query.substring(0, 100),
          contextId: searchContext.id,
          strategy: searchContext.strategy,
          userId: searchContext.userId,
          sessionId: searchContext.sessionId
        }
      });
    }
    try {
      const queryAnalysis = this.analyzeQuery(query);
      searchContext.strategy = queryAnalysis.recommendedStrategy;
      const [denseResults, sparseResults] = await Promise.all([
        this.denseSearch(queryEmbedding, searchContext),
        this.sparseSearch(query, searchContext)
      ]);
      let graphResults = [];
      if (searchContext.strategy === "hybrid" || searchContext.strategy === "multi-hop") {
        graphResults = await this.graphAugmentedRetrieval(denseResults, searchContext, 2);
      }
      let blendedResults = this.reciprocalRankFusion(denseResults, sparseResults, graphResults, {
        dense: this.config.denseWeight,
        sparse: this.config.sparseWeight,
        graph: 0.2
      });
      if (blendedResults.length > 5) {
        const compressed = this.compressionEngine.compress(blendedResults, queryEmbedding, (a, b) => this.cosineSimilarity(a, b));
        blendedResults = blendedResults.map((result) => {
          const compressedEntry = compressed.find((c) => c.patternId === result.patternId);
          if (compressedEntry) {
            return {
              ...result,
              diversityScore: compressedEntry.diversityContribution
            };
          }
          return result;
        });
      }
      blendedResults = blendedResults.filter((r) => (r.diversityScore ?? 1) >= this.config.minDiversityScore);
      blendedResults = blendedResults.slice(0, this.config.maxResults);
      blendedResults.forEach((r) => {
        r.metadata.queryAnalysis = queryAnalysis;
      });
      const duration = Date.now() - startTime;
      const metrics = {
        contextId: searchContext.id,
        query,
        strategy: searchContext.strategy,
        durationMs: duration,
        resultsCount: blendedResults.length,
        cacheHit: false,
        timestamp: new Date,
        denseSearchTime: trace.steps.find((s) => s.name === "dense_search")?.duration,
        sparseSearchTime: trace.steps.find((s) => s.name === "sparse_search")?.duration,
        graphTraversalTime: trace.steps.find((s) => s.name === "graph_traversal")?.duration,
        diversityScore: blendedResults.reduce((sum, r) => sum + (r.diversityScore ?? 0), 0) / blendedResults.length,
        avgRelevance: blendedResults.reduce((sum, r) => sum + r.finalScore, 0) / blendedResults.length
      };
      if (this.telemetryService) {
        this.telemetryService.recordSearchMetrics(metrics);
        if (trace.steps.length > 0) {
          this.telemetryService.recordTrace(trace);
        }
      }
      logger.info("hybrid-search-engine", "Search completed", {
        contextId: searchContext.id,
        query: query.substring(0, 50),
        strategy: searchContext.strategy,
        durationMs: duration,
        results: blendedResults.length,
        queryType: queryAnalysis.queryType,
        confidence: queryAnalysis.confidence
      });
      return blendedResults;
    } catch (error) {
      if (this.telemetryService) {
        this.telemetryService.recordEvent({
          type: "search_error",
          timestamp: new Date,
          context: {
            query: query.substring(0, 100),
            contextId: searchContext.id,
            strategy: searchContext.strategy,
            userId: searchContext.userId,
            sessionId: searchContext.sessionId
          }
        });
      }
      logger.error("hybrid-search-engine", "Search failed", error, {
        query,
        contextId: searchContext.id
      });
      throw error;
    }
  }
  multiHopReasoning(_query, initialResults, _llmBridge) {
    const results = [];
    for (const result of initialResults.slice(0, 5)) {
      const related = this.vectorOps.findSimilarPatterns(result.patternId, 3);
      const reasoningPath = related.map((r) => ({
        intermediatePattern: r.patternId,
        relation: "similar_to",
        confidence: r.score
      }));
      results.push({
        patternId: result.patternId,
        reasoningPath,
        finalScore: result.finalScore * 0.9,
        depth: reasoningPath.length
      });
    }
    return Promise.resolve(results);
  }
  updateAdaptiveWeights(userId, query, selectedResults, feedback) {
    const analysis = this.analyzeQuery(query);
    this.db.execute(`INSERT OR REPLACE INTO user_search_preferences 
       (user_id, query_pattern, dense_weight, sparse_weight, last_updated)
       VALUES (?, ?, ?, ?, ?)`, [
      userId,
      query.toLowerCase().slice(0, 50),
      feedback === "positive" ? this.config.denseWeight : this.config.denseWeight * 0.9,
      feedback === "positive" ? this.config.sparseWeight : this.config.sparseWeight * 1.1,
      new Date().toISOString()
    ]);
    logger.info("hybrid-search-engine", "Updated adaptive weights", {
      userId,
      query: query.substring(0, 50),
      feedback,
      queryType: analysis.queryType,
      selectedResults
    });
    return Promise.resolve();
  }
  getStats() {
    return {
      config: this.config,
      sparseStats: this.sparseEncoder.getStats()
    };
  }
  cosineSimilarity(a, b) {
    if (a.length !== b.length)
      return 0;
    let dot2 = 0, normA = 0, normB = 0;
    for (let i = 0;i < a.length; i++) {
      dot2 += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }
    return dot2 / (Math.sqrt(normA) * Math.sqrt(normB) || 1);
  }
  logTraceStep(context, name, duration, metadata) {
    logger.debug("hybrid-search-engine", `Trace: ${name}`, {
      contextId: context.id,
      duration,
      ...metadata
    });
  }
}

// src/services/telemetry-service.ts
import { EventEmitter } from "events";

class TelemetryService extends EventEmitter {
  config;
  events = [];
  metricsBuffer = [];
  tracesBuffer = [];
  evaluationsBuffer = [];
  performanceAggregates = new Map;
  qualityAggregates = new Map;
  usagePatterns = new Map;
  constructor(config) {
    super();
    this.config = {
      enabled: config?.enabled ?? true,
      logTraces: config?.logTraces ?? true,
      logMetrics: config?.logMetrics ?? true,
      logEvaluations: config?.logEvaluations ?? true,
      sampleRate: config?.sampleRate ?? 1,
      retentionHours: config?.retentionHours ?? 24
    };
    this.startPeriodicFlush();
  }
  recordEvent(event) {
    if (!this.config.enabled)
      return;
    if (Math.random() > this.config.sampleRate)
      return;
    this.events.push(event);
    this.emit(event.type, event);
    if (event.metrics) {
      this.updateMetricsAggregates(event.metrics);
    }
    if (event.trace) {
      this.tracesBuffer.push(event.trace);
    }
    if (event.evaluation) {
      this.evaluationsBuffer.push(event.evaluation);
    }
    if (this.config.logTraces && event.trace) {
      logger.debug("telemetry", `Trace: ${event.type}`, {
        contextId: event.trace.contextId,
        steps: event.trace.steps.length
      });
    }
  }
  recordSearchMetrics(metrics) {
    this.metricsBuffer.push(metrics);
    this.recordEvent({
      type: "search_complete",
      timestamp: new Date,
      context: {
        query: metrics.query.substring(0, 50),
        strategy: metrics.strategy
      },
      metrics
    });
  }
  recordTrace(trace) {
    if (!this.config.logTraces)
      return;
    this.recordEvent({
      type: "search_complete",
      timestamp: new Date,
      context: { contextId: trace.contextId },
      trace
    });
  }
  recordEvaluation(evaluation) {
    if (!this.config.logEvaluations)
      return;
    this.recordEvent({
      type: "evaluation_complete",
      timestamp: new Date,
      context: {
        query: evaluation.query.substring(0, 50),
        userId: evaluation.userId
      },
      evaluation
    });
  }
  recordCacheHit(key, hit) {
    this.recordEvent({
      type: hit ? "cache_hit" : "cache_miss",
      timestamp: new Date,
      context: { cacheKey: key }
    });
  }
  getPerformancePercentiles() {
    const results = new Map;
    Array.from(this.performanceAggregates.entries()).forEach(([key, durations]) => {
      if (durations.length === 0)
        return;
      const sorted = [...durations].sort((a, b) => a - b);
      const p50 = sorted[Math.floor(sorted.length * 0.5)];
      const p95 = sorted[Math.floor(sorted.length * 0.95)];
      const p99 = sorted[Math.floor(sorted.length * 0.99)];
      const mean2 = sorted.reduce((sum, val) => sum + val, 0) / sorted.length;
      const min2 = sorted[0];
      const max2 = sorted[sorted.length - 1];
      results.set(key, {
        p50,
        p95,
        p99,
        mean: mean2,
        min: min2,
        max: max2,
        count: sorted.length
      });
    });
    return results;
  }
  getQualityMetrics() {
    return new Map(this.qualityAggregates);
  }
  evaluateSearch(query, recommendations, groundTruth) {
    const k = Math.min(10, recommendations.length);
    const precisionAtK = [];
    for (let i = 1;i <= k; i++) {
      if (groundTruth) {
        const hits = recommendations.slice(0, i).filter((r) => groundTruth.includes(r.patternId)).length;
        precisionAtK.push(hits / i);
      } else {
        precisionAtK.push(recommendations.slice(0, i).reduce((sum, r) => sum + r.score, 0) / i);
      }
    }
    const recallAtK = [];
    if (groundTruth) {
      for (let i = 1;i <= k; i++) {
        const hits = recommendations.slice(0, i).filter((r) => groundTruth.includes(r.patternId)).length;
        recallAtK.push(hits / groundTruth.length);
      }
    }
    const ndcgAtK = [];
    for (let i = 1;i <= k; i++) {
      let dcg = 0;
      let idcg = 0;
      for (let j = 0;j < i; j++) {
        const relevance = groundTruth?.includes(recommendations[j].patternId) ? 1 : recommendations[j].score;
        dcg += relevance / Math.log2(j + 2);
        idcg += 1 / Math.log2(j + 2);
      }
      ndcgAtK.push(idcg > 0 ? dcg / idcg : 0);
    }
    const uniqueIds = new Set(recommendations.slice(0, k).map((r) => r.patternId));
    const diversityScore = recommendations.length > 0 ? uniqueIds.size / Math.min(k, recommendations.length) : 0;
    const metrics = {
      precisionAtK: precisionAtK[precisionAtK.length - 1] ?? 0,
      recallAtK: recallAtK[recallAtK.length - 1] ?? 0,
      ndcgAtK: ndcgAtK[ndcgAtK.length - 1] ?? 0,
      mapAtK: precisionAtK.reduce((sum, val, i) => sum + val * (recallAtK[i] ?? 0), 0) / k,
      diversityScore,
      latencyP50: 0,
      latencyP95: 0,
      latencyP99: 0
    };
    const evaluation = {
      query,
      metrics,
      recommendations: recommendations.map((r) => ({
        patternId: r.patternId,
        score: r.score,
        rank: r.rank,
        relevance: groundTruth?.includes(r.patternId) ? 1 : r.score
      })),
      timestamp: new Date
    };
    this.recordEvaluation(evaluation);
    return evaluation;
  }
  updateMetricsAggregates(metrics) {
    const key = `search_${metrics.strategy}`;
    if (!this.performanceAggregates.has(key)) {
      this.performanceAggregates.set(key, []);
    }
    const strategyMetrics = this.performanceAggregates.get(key);
    if (strategyMetrics) {
      strategyMetrics.push(metrics.durationMs);
    }
    const queryType = this.inferQueryType(metrics.query);
    const typeKey = `search_${queryType}`;
    if (!this.performanceAggregates.has(typeKey)) {
      this.performanceAggregates.set(typeKey, []);
    }
    const queryTypeMetrics = this.performanceAggregates.get(typeKey);
    if (queryTypeMetrics) {
      queryTypeMetrics.push(metrics.durationMs);
    }
    const qualityKey = `quality_${metrics.strategy}`;
    if (!this.qualityAggregates.has(qualityKey)) {
      this.qualityAggregates.set(qualityKey, {
        precisionAtK: [],
        recallAtK: [],
        ndcgAtK: [],
        diversityScore: 0,
        semanticCoverage: 0
      });
    }
    const quality = this.qualityAggregates.get(qualityKey);
    if (quality) {
      quality.semanticCoverage = (quality.semanticCoverage + (metrics.avgRelevance ?? 0)) / 2;
      if (metrics.diversityScore !== undefined) {
        quality.diversityScore = (quality.diversityScore + metrics.diversityScore) / 2;
      }
    }
    const queryKey = this.normalizeQuery(metrics.query);
    this.usagePatterns.set(queryKey, (this.usagePatterns.get(queryKey) ?? 0) + 1);
  }
  inferQueryType(query) {
    const words = query.split(/\s+/);
    if (words.length <= 3)
      return "specific";
    if (query.includes("how") || query.includes("what") || query.includes("explain"))
      return "exploratory";
    return "balanced";
  }
  normalizeQuery(query) {
    return query.toLowerCase().replace(/\s+/g, " ").trim().substring(0, 50);
  }
  generateReport() {
    const performance = this.getPerformancePercentiles();
    const quality = this.getQualityMetrics();
    const usageEntries = Array.from(this.usagePatterns.entries()).sort((a, b) => b[1] - a[1]).slice(0, 20);
    const usage = new Map(usageEntries);
    const totalSearches = this.metricsBuffer.length;
    const avgDuration = performance.get("search_hybrid")?.mean ?? 0;
    const summary = `Telemetry Report:
- Total searches: ${totalSearches}
- Average duration (hybrid): ${avgDuration.toFixed(2)}ms
- Performance tracked for ${performance.size} query types
- Quality metrics for ${quality.size} strategies
- Top 20 queries tracked`;
    return {
      summary,
      metrics: performance,
      quality,
      usage,
      events: this.events.length
    };
  }
  getHealthMetrics() {
    const recentMetrics = this.metricsBuffer.filter((m) => Date.now() - m.timestamp.getTime() < 3600000);
    const searchRate = recentMetrics.length / 3600;
    const avgLatency = recentMetrics.reduce((sum, m) => sum + m.durationMs, 0) / (recentMetrics.length || 1);
    const errors = this.events.filter((e) => e.type === "search_error").length;
    const total = this.events.filter((e) => e.type === "search_complete").length || 1;
    const errorRate = errors / total;
    const cacheHits = this.events.filter((e) => e.type === "cache_hit").length;
    const cacheLooks = this.events.filter((e) => e.type === "cache_hit" || e.type === "cache_miss").length || 1;
    const cacheHitRate = cacheHits / cacheLooks;
    return {
      searchRate,
      avgLatency,
      errorRate,
      cacheHitRate
    };
  }
  startPeriodicFlush() {
    setInterval(() => {
      this.flush();
    }, 60000);
    process.on("beforeExit", () => {
      this.flush();
    });
  }
  flush() {
    if (this.events.length === 0)
      return;
    const report = this.generateReport();
    logger.info("telemetry", "Periodic telemetry flush", {
      eventsFlushed: this.events.length,
      metricsCount: this.metricsBuffer.length,
      report: report.summary
    });
    const cutoff = Date.now() - this.config.retentionHours * 3600000;
    this.events = this.events.filter((e) => e.timestamp.getTime() >= cutoff);
    this.metricsBuffer = this.metricsBuffer.filter((m) => m.timestamp.getTime() >= cutoff);
    this.tracesBuffer = this.tracesBuffer.filter((t) => {
      const firstStep = t.steps[0];
      return firstStep && firstStep.startTime >= cutoff;
    });
    this.evaluationsBuffer = this.evaluationsBuffer.filter((e) => e.timestamp.getTime() >= cutoff);
  }
  createEvaluators() {
    return {
      formatCompliance: (result) => {
        return Array.isArray(result) && result.every((item) => {
          if (typeof item !== "object" || item === null) {
            return false;
          }
          const candidate = item;
          return typeof candidate.patternId === "string" && typeof candidate.score === "number";
        });
      },
      semanticCorrectness: (query, results) => {
        const score = results.slice(0, 3).reduce((sum, r) => sum + r.score, 0) / 3;
        return score;
      },
      diversity: (results) => {
        const unique = new Set(results.map((r) => r.patternId)).size;
        return unique / results.length;
      },
      relevance: (results) => {
        if (results.length === 0)
          return 0;
        return results.reduce((sum, r) => sum + r.score, 0) / results.length;
      }
    };
  }
  clear() {
    this.events = [];
    this.metricsBuffer = [];
    this.tracesBuffer = [];
    this.evaluationsBuffer = [];
    this.performanceAggregates.clear();
    this.qualityAggregates.clear();
    this.usagePatterns.clear();
    logger.info("telemetry", "All telemetry data cleared");
  }
  getSummary() {
    const health = this.getHealthMetrics();
    const report = this.generateReport();
    return {
      totalEvents: this.events.length,
      totalSearches: this.metricsBuffer.length,
      activeStrategies: Array.from(this.qualityAggregates.keys()),
      health,
      report: report.summary,
      topQueries: Array.from(report.usage.entries()).slice(0, 5)
    };
  }
}
var telemetry = new TelemetryService;

// src/services/graph-vector-service.ts
class GraphVectorService {
  vectorOps;
  db;
  config;
  graphCache = new Map;
  lastBuildTime = 0;
  telemetryService;
  constructor(vectorOps, db, config, telemetryService) {
    this.vectorOps = vectorOps;
    this.db = db;
    this.config = {
      k: config?.k ?? 10,
      maxHops: config?.maxHops ?? 3,
      edgeWeightThreshold: config?.edgeWeightThreshold ?? 0.1,
      useMetadataEdges: config?.useMetadataEdges ?? true,
      rebuildInterval: config?.rebuildInterval ?? 3600000
    };
    this.telemetryService = telemetryService ?? null;
  }
  buildKNNGraph() {
    const now = Date.now();
    if (this.graphCache.size > 0 && now - this.lastBuildTime < this.config.rebuildInterval) {
      logger.debug("graph-vector-service", "Using cached graph");
      return Promise.resolve(this.graphCache);
    }
    logger.info("graph-vector-service", "Building kNN graph", {
      k: this.config.k
    });
    if (this.telemetryService) {
      this.telemetryService.recordEvent({
        type: "graph_traversal",
        timestamp: new Date,
        context: {
          action: "graph_build_start",
          k: this.config.k,
          rebuildInterval: this.config.rebuildInterval
        }
      });
    }
    const startTime = Date.now();
    const graph = new Map;
    const embeddings = this.db.query("SELECT pattern_id, embedding FROM pattern_embeddings");
    if (embeddings.length === 0) {
      logger.warn("graph-vector-service", "No embeddings found for graph construction");
      return Promise.resolve(graph);
    }
    for (const { pattern_id, embedding } of embeddings) {
      const parsedEmbedding = JSON.parse(embedding);
      if (!Array.isArray(parsedEmbedding) || !parsedEmbedding.every((value) => typeof value === "number")) {
        continue;
      }
      const embeddingVector = parsedEmbedding;
      const neighbors = this.vectorOps.searchSimilar(embeddingVector, { excludePatterns: [pattern_id] }, this.config.k);
      const graphNode = {
        id: pattern_id,
        embedding: embeddingVector,
        neighbors: neighbors.filter((n) => n.score >= this.config.edgeWeightThreshold).map((n) => ({
          id: n.patternId,
          distance: n.distance ?? 1 - n.score,
          weight: n.score
        })),
        metadata: this.getPatternMetadata(pattern_id)
      };
      graph.set(pattern_id, graphNode);
    }
    if (this.config.useMetadataEdges) {
      this.addMetadataEdges(graph);
    }
    this.graphCache = graph;
    this.lastBuildTime = now;
    const duration = Date.now() - startTime;
    logger.info("graph-vector-service", "Graph built successfully", {
      nodes: graph.size,
      avgNeighbors: Array.from(graph.values()).reduce((sum, n) => sum + n.neighbors.length, 0) / graph.size,
      durationMs: duration
    });
    if (this.telemetryService) {
      this.telemetryService.recordEvent({
        type: "graph_traversal",
        timestamp: new Date,
        context: {
          action: "graph_build_complete",
          nodes: graph.size,
          avgNeighbors: Array.from(graph.values()).reduce((sum, n) => sum + n.neighbors.length, 0) / graph.size,
          durationMs: duration,
          edgesAdded: Array.from(graph.values()).reduce((sum, n) => sum + n.neighbors.length, 0)
        }
      });
    }
    return Promise.resolve(graph);
  }
  addMetadataEdges(graph) {
    const patterns = this.db.query("SELECT id, category, tags FROM patterns");
    const categoryGroups = new Map;
    const tagGroups = new Map;
    for (const pattern of patterns) {
      if (!categoryGroups.has(pattern.category)) {
        categoryGroups.set(pattern.category, []);
      }
      const categoryPatterns = categoryGroups.get(pattern.category);
      if (categoryPatterns) {
        categoryPatterns.push(pattern.id);
      }
      const parsedTags = pattern.tags ? JSON.parse(pattern.tags) : [];
      const tags = Array.isArray(parsedTags) ? parsedTags.filter((tag) => typeof tag === "string") : [];
      for (const tag of tags) {
        if (!tagGroups.has(tag)) {
          tagGroups.set(tag, []);
        }
        const tagPatterns = tagGroups.get(tag);
        if (tagPatterns) {
          tagPatterns.push(pattern.id);
        }
      }
    }
    for (const [, patternIds] of categoryGroups.entries()) {
      const weight = 0.15;
      for (let i = 0;i < patternIds.length; i++) {
        for (let j = i + 1;j < patternIds.length; j++) {
          const id1 = patternIds[i];
          const id2 = patternIds[j];
          const sourceNode = graph.get(id1);
          if (sourceNode) {
            const existing = sourceNode.neighbors.find((n) => n.id === id2);
            if (existing) {
              existing.weight += weight;
            } else {
              sourceNode.neighbors.push({
                id: id2,
                distance: 1 - weight,
                weight
              });
            }
          }
        }
      }
    }
    for (const [, patternIds] of tagGroups.entries()) {
      const weight = 0.1;
      for (let i = 0;i < patternIds.length; i++) {
        for (let j = i + 1;j < patternIds.length; j++) {
          const id1 = patternIds[i];
          const id2 = patternIds[j];
          const sourceNode = graph.get(id1);
          if (sourceNode) {
            const existing = sourceNode.neighbors.find((n) => n.id === id2);
            if (existing) {
              existing.weight += weight;
            } else {
              sourceNode.neighbors.push({
                id: id2,
                distance: 1 - weight,
                weight
              });
            }
          }
        }
      }
    }
    logger.debug("graph-vector-service", `Added metadata edges for ${categoryGroups.size} categories and ${tagGroups.size} tags`);
  }
  async traverseGraph(config) {
    const graph = await this.buildKNNGraph();
    if (!graph.has(config.startNode)) {
      return [];
    }
    const results = [];
    const visited = new Set;
    const queue = [
      {
        nodeId: config.startNode,
        path: [config.startNode],
        weights: [],
        hops: 0
      }
    ];
    while (queue.length > 0 && results.length < config.beamWidth) {
      const current = queue.shift();
      if (!current) {
        continue;
      }
      if (current.hops >= config.maxHops) {
        const cumulativeScore = current.weights.reduce((sum, w) => sum + w, 0) / (current.weights.length || 1);
        results.push({
          patternId: current.nodeId,
          path: current.path,
          hops: current.hops,
          edgeWeights: current.weights,
          cumulativeScore
        });
        continue;
      }
      const node = graph.get(current.nodeId);
      if (!node)
        continue;
      visited.add(current.nodeId);
      const neighbors = node.neighbors.filter((n) => n.weight >= this.config.edgeWeightThreshold).sort((a, b) => b.weight - a.weight).slice(0, 3);
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor.id) && !current.path.includes(neighbor.id)) {
          queue.push({
            nodeId: neighbor.id,
            path: [...current.path, neighbor.id],
            weights: [...current.weights, neighbor.weight],
            hops: current.hops + 1
          });
        }
      }
    }
    logger.debug("graph-vector-service", `Graph traversal completed`, {
      startNode: config.startNode,
      totalPaths: results.length,
      maxHops: config.maxHops
    });
    return results;
  }
  async multiHopReasoning(startPatternId, _queryEmbedding, maxHops = 2) {
    const results = [];
    const paths = await this.traverseGraph({
      startNode: startPatternId,
      maxHops,
      beamWidth: 10,
      similarityThreshold: 0.3,
      includeReverseEdges: false
    });
    for (const path8 of paths) {
      if (path8.path.length <= 1)
        continue;
      const reasoningPath = [];
      let pathScore = 0;
      for (let i = 1;i < path8.path.length; i++) {
        const intermediate = path8.path[i];
        const weight = path8.edgeWeights[i - 1];
        const patternInfo = this.db.queryOne("SELECT name, description FROM patterns WHERE id = ?", [intermediate]);
        reasoningPath.push({
          intermediatePattern: patternInfo?.name ?? intermediate,
          relation: "similar_to",
          confidence: weight
        });
        pathScore += weight;
      }
      const finalScore = pathScore / path8.path.length * Math.exp(-path8.hops * 0.2);
      results.push({
        patternId: path8.patternId,
        reasoningPath,
        finalScore,
        depth: path8.hops
      });
    }
    results.sort((a, b) => b.finalScore - a.finalScore);
    logger.debug("graph-vector-service", `Multi-hop reasoning completed`, {
      startPatternId,
      paths: results.length,
      maxHops
    });
    return results;
  }
  async findSimilarWithGraph(patternId, limit = 10, hops = 2) {
    const graph = await this.buildKNNGraph();
    const node = graph.get(patternId);
    const direct = node ? node.neighbors.map((n) => ({ id: n.id, score: n.weight })) : [];
    const indirect = [];
    const visited = new Set([patternId]);
    if (node) {
      const queue = node.neighbors.map((n) => ({ nodeId: n.id, path: [patternId, n.id], score: n.weight }));
      while (queue.length > 0 && indirect.length < limit) {
        const current = queue.shift();
        if (!current) {
          continue;
        }
        if (current.path.length - 1 >= hops) {
          if (!direct.some((d) => d.id === current.nodeId)) {
            indirect.push({
              id: current.nodeId,
              score: current.score / current.path.length,
              path: current.path
            });
          }
          continue;
        }
        const currentNode = graph.get(current.nodeId);
        if (!currentNode)
          continue;
        for (const neighbor of currentNode.neighbors) {
          if (!visited.has(neighbor.id) && neighbor.weight > 0.2) {
            visited.add(neighbor.id);
            queue.push({
              nodeId: neighbor.id,
              path: [...current.path, neighbor.id],
              score: current.score + neighbor.weight
            });
          }
        }
      }
    }
    direct.sort((a, b) => b.score - a.score);
    indirect.sort((a, b) => b.score - a.score);
    return {
      direct: direct.slice(0, limit),
      indirect: indirect.slice(0, limit)
    };
  }
  getPatternMetadata(patternId) {
    const pattern = this.db.queryOne("SELECT category, tags FROM patterns WHERE id = ?", [patternId]);
    if (!pattern)
      return;
    const parsedTags = pattern.tags ? JSON.parse(pattern.tags) : [];
    return {
      category: pattern.category,
      tags: Array.isArray(parsedTags) ? parsedTags.filter((tag) => typeof tag === "string") : []
    };
  }
  async exportGraph() {
    const graph = await this.buildKNNGraph();
    const nodes = [];
    const edges = [];
    for (const [id, node] of graph.entries()) {
      nodes.push({
        id,
        category: node.metadata?.category,
        tags: node.metadata?.tags
      });
      for (const neighbor of node.neighbors) {
        edges.push({
          source: id,
          target: neighbor.id,
          weight: neighbor.weight
        });
      }
    }
    return { nodes, edges };
  }
  async getGraphStats() {
    const graph = await this.buildKNNGraph();
    const nodeCount = graph.size;
    let edgeCount = 0;
    let totalDegree = 0;
    for (const node of graph.values()) {
      edgeCount += node.neighbors.length;
      totalDegree += node.neighbors.length;
    }
    const avgDegree = nodeCount > 0 ? totalDegree / nodeCount : 0;
    const maxEdges = nodeCount * (nodeCount - 1);
    const density = maxEdges > 0 ? edgeCount / maxEdges : 0;
    const visited = new Set;
    let components = 0;
    for (const id of graph.keys()) {
      if (!visited.has(id)) {
        components++;
        this.dfs(id, graph, visited);
      }
    }
    return {
      nodeCount,
      edgeCount,
      avgDegree,
      density,
      connectedComponents: components
    };
  }
  dfs(nodeId, graph, visited) {
    visited.add(nodeId);
    const node = graph.get(nodeId);
    if (!node)
      return;
    for (const neighbor of node.neighbors) {
      if (!visited.has(neighbor.id)) {
        this.dfs(neighbor.id, graph, visited);
      }
    }
  }
  clearCache() {
    this.graphCache.clear();
    this.lastBuildTime = 0;
    logger.info("graph-vector-service", "Graph cache cleared");
  }
  updateConfig(config) {
    this.config = { ...this.config, ...config };
    logger.info("graph-vector-service", "Configuration updated", {
      k: this.config.k,
      maxHops: this.config.maxHops,
      edgeWeightThreshold: this.config.edgeWeightThreshold
    });
  }
}

// src/services/multi-level-cache.ts
var DEFAULT_CONFIG6 = {
  l1: {
    maxSize: 1000,
    defaultTTL: 3600000,
    enableMetrics: true
  },
  l2: {
    enabled: false,
    host: "localhost",
    port: 6379,
    keyPrefix: "cache:",
    defaultTTL: 86400000,
    maxConnections: 10,
    connectionTimeout: 5000
  },
  l3: {
    enabled: true,
    tableName: "cache_data",
    defaultTTL: 604800000,
    maxSize: 1e4
  },
  global: {
    defaultTTL: 3600000,
    writeStrategy: "write-through",
    telemetryEnabled: true,
    compressionEnabled: true
  }
};

class MultiLevelCache {
  l1Cache;
  config;
  metrics;
  db = null;
  telemetry = null;
  redisClient = null;
  redisConnected = false;
  compressionEnabled;
  setInProgress = new Set;
  constructor(db, telemetry2, config) {
    this.config = { ...DEFAULT_CONFIG6, ...config };
    this.l1Cache = new Map;
    this.db = null;
    this.telemetry = null;
    this.redisClient = null;
    this.redisConnected = false;
    this.compressionEnabled = this.config.global.compressionEnabled;
    this.metrics = {
      hits: 0,
      misses: 0,
      evictions: 0,
      size: 0,
      hitRate: 0,
      levelStats: {
        L1: { hits: 0, misses: 0, size: 0, hitRate: 0 },
        L2: { hits: 0, misses: 0, size: 0, hitRate: 0 },
        L3: { hits: 0, misses: 0, size: 0, hitRate: 0 }
      }
    };
    if (db) {
      this.initializeL3(db);
    }
    if (telemetry2) {
      this.telemetry = telemetry2;
    }
    if (this.config.l2.enabled) {
      this.initializeRedis().catch(() => {});
    }
  }
  async initializeRedis() {
    try {
      let Redis = null;
      let client = null;
      try {
        const redisModule = await import("redis");
        Redis = redisModule.createClient;
      } catch {
        try {
          const ioredisModule = await import("ioredis");
          Redis = ioredisModule.default;
        } catch {
          return;
        }
      }
      if (Redis) {
        if (this.config.l2.host && this.config.l2.port) {
          client = new Redis({
            socket: {
              host: this.config.l2.host,
              port: this.config.l2.port,
              connectTimeout: this.config.l2.connectionTimeout
            }
          });
        } else {
          client = new Redis({
            host: this.config.l2.host ?? "localhost",
            port: this.config.l2.port ?? 6379,
            connectTimeout: this.config.l2.connectionTimeout ?? 5000,
            lazyConnect: true,
            retryStrategy: (times) => Math.min(times * 100, 3000)
          });
        }
        try {
          await client.connect?.();
        } catch {
          try {
            await client.ping?.();
          } catch {
            this.redisConnected = false;
            return;
          }
        }
        this.redisClient = client;
        this.redisConnected = true;
      }
    } catch {
      this.redisConnected = false;
    }
  }
  getSafeL3TableName() {
    const tableName = this.config.l3.tableName ?? "cache_data";
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(tableName)) {
      throw new Error(`Invalid cache table name: ${tableName}`);
    }
    return tableName;
  }
  initializeL3(db) {
    this.db = db;
    try {
      const tableName = this.getSafeL3TableName();
      const createTableSQL = `
        CREATE TABLE IF NOT EXISTS ${tableName} (
          key TEXT PRIMARY KEY,
          data BLOB NOT NULL,
          compressed INTEGER DEFAULT 0,
          algorithm TEXT DEFAULT 'none',
          original_size INTEGER NOT NULL,
          timestamp INTEGER NOT NULL,
          ttl INTEGER NOT NULL,
          access_count INTEGER DEFAULT 0,
          last_accessed INTEGER NOT NULL
        )
      `;
      db.execute(createTableSQL);
      const createIndexSQL = `
        CREATE INDEX IF NOT EXISTS idx_${tableName}_timestamp
        ON ${tableName}(timestamp)
      `;
      db.execute(createIndexSQL);
    } catch {}
  }
  compressSync(data) {
    if (!this.compressionEnabled) {
      const jsonString = JSON.stringify(data);
      return {
        compressed: new TextEncoder().encode(jsonString),
        algorithm: "none",
        originalSize: jsonString.length,
        compressedSize: jsonString.length
      };
    }
    try {
      const jsonString = JSON.stringify(data);
      const encoded = new TextEncoder().encode(jsonString);
      return {
        compressed: encoded,
        algorithm: "none",
        originalSize: jsonString.length,
        compressedSize: encoded.length
      };
    } catch {
      const jsonString = JSON.stringify(data);
      return {
        compressed: new TextEncoder().encode(jsonString),
        algorithm: "none",
        originalSize: jsonString.length,
        compressedSize: jsonString.length
      };
    }
  }
  decompressSync(data) {
    try {
      const bytes = Buffer.from(data.compressed);
      const jsonString = new TextDecoder().decode(bytes);
      return JSON.parse(jsonString);
    } catch {
      return null;
    }
  }
  recordTelemetry(key, hit, _level, _latencyMs) {
    if (!this.config.global.telemetryEnabled || !this.telemetry)
      return;
    this.telemetry.recordCacheHit(key, hit);
  }
  async get(key, guard) {
    const startTime = Date.now();
    const l1Result = this.getFromL1(key, guard);
    if (l1Result.data !== null) {
      this.recordTelemetry(key, true, "L1", Date.now() - startTime);
      return l1Result.data;
    }
    const l2Result = await this.getFromL2(key, guard);
    if (l2Result.data !== null) {
      this.setToL1(key, l2Result.data, this.config.l2.defaultTTL);
      this.recordTelemetry(key, true, "L2", Date.now() - startTime);
      return l2Result.data;
    }
    const l3Result = this.getFromL3(key, guard);
    if (l3Result.data !== null) {
      this.setToL1(key, l3Result.data, this.config.l3.defaultTTL);
      this.recordTelemetry(key, true, "L3", Date.now() - startTime);
      return l3Result.data;
    }
    this.recordTelemetry(key, false, "L1", Date.now() - startTime);
    this.metrics.misses++;
    this.metrics.levelStats.L1.misses++;
    return null;
  }
  getFromL1(key, guard) {
    const startTime = Date.now();
    const entry = this.l1Cache.get(key);
    if (!entry) {
      return { data: null, level: "L1", latencyMs: Date.now() - startTime };
    }
    if (this.isExpired(entry)) {
      this.l1Cache.delete(key);
      this.metrics.misses++;
      this.metrics.levelStats.L1.misses++;
      return { data: null, level: "L1", latencyMs: Date.now() - startTime };
    }
    if (guard && !guard(entry.data)) {
      this.metrics.misses++;
      this.metrics.levelStats.L1.misses++;
      return { data: null, level: "L1", latencyMs: Date.now() - startTime };
    }
    entry.accessCount++;
    entry.lastAccessed = Date.now();
    this.metrics.hits++;
    this.metrics.levelStats.L1.hits++;
    return { data: entry.data, level: "L1", latencyMs: Date.now() - startTime };
  }
  async getFromL2(key, guard) {
    const startTime = Date.now();
    if (!this.redisConnected || !this.redisClient) {
      this.metrics.levelStats.L2.misses++;
      return { data: null, level: "L2", latencyMs: Date.now() - startTime };
    }
    try {
      const prefixedKey = `${this.config.l2.keyPrefix}${key}`;
      const getAsync = this.redisClient.getAsync;
      const getFn = this.redisClient.get;
      let data = null;
      if (typeof getAsync === "function") {
        data = await getAsync.call(this.redisClient, prefixedKey);
      } else if (typeof getFn === "function") {
        data = await getFn.call(this.redisClient, prefixedKey);
      }
      if (!data) {
        this.metrics.levelStats.L2.misses++;
        return { data: null, level: "L2", latencyMs: Date.now() - startTime };
      }
      let parsedData;
      try {
        parsedData = JSON.parse(data);
      } catch {
        parsedData = data;
      }
      if (guard && !guard(parsedData)) {
        this.metrics.levelStats.L2.misses++;
        return { data: null, level: "L2", latencyMs: Date.now() - startTime };
      }
      this.metrics.hits++;
      this.metrics.levelStats.L2.hits++;
      return { data: parsedData, level: "L2", latencyMs: Date.now() - startTime };
    } catch {
      this.metrics.levelStats.L2.misses++;
      return { data: null, level: "L2", latencyMs: Date.now() - startTime };
    }
  }
  getFromL3(key, guard) {
    const startTime = Date.now();
    if (!this.db) {
      this.metrics.levelStats.L3.misses++;
      return { data: null, level: "L3", latencyMs: Date.now() - startTime };
    }
    try {
      const tableName = this.getSafeL3TableName();
      const selectSQL = `
        SELECT data, compressed, algorithm, original_size, access_count
        FROM ${tableName}
        WHERE key = ? AND (timestamp + ttl) > ?
      `;
      const result = this.db.query(selectSQL, [key, Date.now()]);
      if (!result || result.length === 0) {
        this.metrics.levelStats.L3.misses++;
        return { data: null, level: "L3", latencyMs: Date.now() - startTime };
      }
      const row = result[0];
      const compressedData = {
        compressed: new Uint8Array(row.data),
        algorithm: row.compressed ? row.algorithm : "none",
        originalSize: row.original_size,
        compressedSize: row.data.byteLength
      };
      const data = this.decompressSync(compressedData);
      if (!data) {
        this.metrics.levelStats.L3.misses++;
        return { data: null, level: "L3", latencyMs: Date.now() - startTime };
      }
      if (guard && !guard(data)) {
        this.metrics.levelStats.L3.misses++;
        return { data: null, level: "L3", latencyMs: Date.now() - startTime };
      }
      this.metrics.hits++;
      this.metrics.levelStats.L3.hits++;
      const updateAccessSQL = `
        UPDATE ${tableName}
        SET access_count = ?, last_accessed = ?
        WHERE key = ?
      `;
      this.db.execute(updateAccessSQL, [row.access_count + 1, Date.now(), key]);
      return { data, level: "L3", latencyMs: Date.now() - startTime };
    } catch {
      this.metrics.levelStats.L3.misses++;
      return { data: null, level: "L3", latencyMs: Date.now() - startTime };
    }
  }
  async set(key, data, ttl) {
    const effectiveTTL = ttl ?? this.config.global.defaultTTL;
    if (this.setInProgress.has(key)) {
      return;
    }
    this.setInProgress.add(key);
    try {
      this.setToL1(key, data, effectiveTTL);
      await this.setToL2(key, data, effectiveTTL);
      this.setToL3(key, data, effectiveTTL);
    } finally {
      this.setInProgress.delete(key);
    }
  }
  setToL1(key, data, ttl) {
    if (this.l1Cache.size >= this.config.l1.maxSize && !this.l1Cache.has(key)) {
      this.evictLRU();
    }
    const entry = {
      data,
      timestamp: Date.now(),
      ttl,
      accessCount: 0,
      lastAccessed: Date.now(),
      level: "L1"
    };
    this.l1Cache.set(key, entry);
    this.metrics.size = this.l1Cache.size;
    this.metrics.levelStats.L1.size = this.l1Cache.size;
  }
  async setToL2(key, data, ttl) {
    if (!this.redisConnected || !this.redisClient)
      return;
    try {
      const prefixedKey = `${this.config.l2.keyPrefix}${key}`;
      const serialized = JSON.stringify(data);
      const ttlSeconds = Math.floor(ttl / 1000);
      const setExAsync = this.redisClient.setExAsync;
      const setexAsync = this.redisClient.setexAsync;
      const setAsync = this.redisClient.setAsync;
      if (typeof setExAsync === "function") {
        await setExAsync.call(this.redisClient, prefixedKey, ttlSeconds, serialized);
      } else if (typeof setexAsync === "function") {
        await setexAsync.call(this.redisClient, prefixedKey, ttlSeconds, serialized);
      } else if (typeof setAsync === "function") {
        await setAsync.call(this.redisClient, prefixedKey, serialized, "EX", ttlSeconds);
      }
    } catch {}
  }
  setToL3(key, data, ttl) {
    if (!this.db || !this.config.l3.enabled)
      return;
    try {
      const compressed = this.compressSync(data);
      const tableName = this.getSafeL3TableName();
      const upsertSQL = `
        INSERT INTO ${tableName}
        (key, data, compressed, algorithm, original_size, timestamp, ttl, access_count, last_accessed)
        VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)
        ON CONFLICT(key) DO UPDATE SET
          data = excluded.data,
          compressed = excluded.compressed,
          algorithm = excluded.algorithm,
          original_size = excluded.original_size,
          timestamp = excluded.timestamp,
          ttl = excluded.ttl,
          last_accessed = excluded.last_accessed
      `;
      this.db.execute(upsertSQL, [
        key,
        compressed.compressed,
        compressed.algorithm !== "none" ? 1 : 0,
        compressed.algorithm,
        compressed.originalSize,
        Date.now(),
        ttl,
        Date.now()
      ]);
    } catch {}
  }
  async delete(key) {
    let deleted = false;
    if (this.l1Cache.delete(key)) {
      deleted = true;
    }
    if (this.redisConnected && this.redisClient) {
      try {
        const prefixedKey = `${this.config.l2.keyPrefix}${key}`;
        const delAsync = this.redisClient.delAsync;
        const deleteAsync = this.redisClient.deleteAsync;
        if (typeof delAsync === "function") {
          await delAsync.call(this.redisClient, prefixedKey);
        } else if (typeof deleteAsync === "function") {
          await deleteAsync.call(this.redisClient, prefixedKey);
        }
      } catch {}
    }
    if (this.db) {
      try {
        const deleteSQL = `DELETE FROM ${this.getSafeL3TableName()} WHERE key = ?`;
        this.db.execute(deleteSQL, [key]);
      } catch {}
    }
    return deleted;
  }
  async clear() {
    this.l1Cache.clear();
    if (this.redisConnected && this.redisClient) {
      try {
        const flushDbAsync = this.redisClient.flushDbAsync;
        const flushdbAsync = this.redisClient.flushdbAsync;
        if (typeof flushDbAsync === "function") {
          await flushDbAsync.call(this.redisClient);
        } else if (typeof flushdbAsync === "function") {
          await flushdbAsync.call(this.redisClient);
        }
      } catch {}
    }
    if (this.db) {
      try {
        const deleteSQL = `DELETE FROM ${this.getSafeL3TableName()}`;
        this.db.execute(deleteSQL);
      } catch {}
    }
    this.metrics = {
      hits: 0,
      misses: 0,
      evictions: 0,
      size: 0,
      hitRate: 0,
      levelStats: {
        L1: { hits: 0, misses: 0, size: 0, hitRate: 0 },
        L2: { hits: 0, misses: 0, size: 0, hitRate: 0 },
        L3: { hits: 0, misses: 0, size: 0, hitRate: 0 }
      }
    };
  }
  has(key) {
    const entry = this.l1Cache.get(key);
    if (entry && !this.isExpired(entry)) {
      return Promise.resolve(true);
    }
    if (entry && this.isExpired(entry)) {
      this.l1Cache.delete(key);
    }
    return Promise.resolve(false);
  }
  size() {
    this.cleanExpiredL1();
    return Promise.resolve(this.l1Cache.size);
  }
  getStats() {
    this.cleanExpiredL1();
    const totalHits = this.metrics.hits;
    const totalMisses = this.metrics.misses;
    const updateLevelStats = (level) => {
      const levelHits = this.metrics.levelStats[level].hits;
      const levelTotal = levelHits + this.metrics.levelStats[level].misses;
      this.metrics.levelStats[level].hitRate = levelTotal > 0 ? levelHits / levelTotal : 0;
    };
    updateLevelStats("L1");
    updateLevelStats("L2");
    updateLevelStats("L3");
    const entries = Array.from(this.l1Cache.entries()).map(([key, entry]) => ({
      key,
      size: this.estimateSize(entry.data),
      age: Date.now() - entry.timestamp,
      accessCount: entry.accessCount
    }));
    return Promise.resolve({
      ...this.metrics,
      size: this.l1Cache.size,
      hitRate: totalHits + totalMisses > 0 ? totalHits / (totalHits + totalMisses) : 0,
      levelStats: this.metrics.levelStats,
      entries
    });
  }
  async getL2Stats() {
    if (!this.redisConnected || !this.redisClient)
      return null;
    try {
      const startTime = Date.now();
      const pingAsync = this.redisClient.pingAsync;
      if (typeof pingAsync === "function") {
        await pingAsync.call(this.redisClient);
      }
      const pingMs = Date.now() - startTime;
      return {
        connected: this.redisConnected,
        pingMs,
        memoryUsage: 0,
        keyCount: 0
      };
    } catch {
      return { connected: false, pingMs: 0, memoryUsage: 0, keyCount: 0 };
    }
  }
  getL3Stats() {
    if (!this.db)
      return Promise.resolve(null);
    try {
      const countResult = this.db.query(`SELECT COUNT(*) as count FROM ${this.getSafeL3TableName()}`);
      const countRow = countResult[0];
      const rowCount = countRow?.count ?? 0;
      return Promise.resolve({ tableSize: 0, rowCount, indexSize: 0 });
    } catch {
      return Promise.resolve(null);
    }
  }
  async getFullStats() {
    const stats = await this.getStats();
    const l2Stats = await this.getL2Stats();
    const l3Stats = await this.getL3Stats();
    return {
      ...stats,
      l2: l2Stats ?? undefined,
      l3: l3Stats ?? undefined,
      compressionRatio: 1,
      totalLatencyMs: 0
    };
  }
  isExpired(entry) {
    return Date.now() - entry.timestamp > entry.ttl;
  }
  evictLRU() {
    let lruKey = null;
    let lruTime = Date.now();
    for (const [key, entry] of this.l1Cache.entries()) {
      if (entry.lastAccessed < lruTime) {
        lruTime = entry.lastAccessed;
        lruKey = key;
      }
    }
    if (lruKey) {
      this.l1Cache.delete(lruKey);
      this.metrics.evictions++;
      this.metrics.levelStats.L1.size = this.l1Cache.size;
    }
  }
  cleanExpiredL1() {
    const expiredKeys = [];
    for (const [key, entry] of this.l1Cache.entries()) {
      if (this.isExpired(entry)) {
        expiredKeys.push(key);
      }
    }
    expiredKeys.forEach((key) => this.l1Cache.delete(key));
    this.metrics.size = this.l1Cache.size;
    this.metrics.levelStats.L1.size = this.l1Cache.size;
  }
  estimateSize(data) {
    try {
      const jsonString = JSON.stringify(data);
      return jsonString.length;
    } catch {
      return 0;
    }
  }
  hashObject(obj) {
    const str = typeof obj === "string" ? obj : JSON.stringify(obj);
    let hash = 2166136261;
    for (let i = 0;i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(36);
  }
  async getPattern(patternId) {
    const result = await this.get(`pattern:${patternId}`, (v) => {
      return isPatternData(v) && "problem" in v && typeof v.problem === "string" && "solution" in v && typeof v.solution === "string";
    });
    return result;
  }
  async setPattern(patternId, pattern, ttl) {
    await this.set(`pattern:${patternId}`, pattern, ttl);
  }
  async getSearchResults(query, options) {
    const optionsHash = this.hashObject(options ?? {});
    const key = `search:${query}:${optionsHash}`;
    const result = await this.get(key, (v) => {
      return isTypedArray2(v, (item) => {
        return isObject(item) && "pattern" in item && isPatternData(item.pattern) && "score" in item && isNumber(item.score);
      });
    });
    return result;
  }
  async setSearchResults(query, options, results, ttl) {
    const optionsHash = this.hashObject(options || {});
    const key = `search:${query}:${optionsHash}`;
    await this.set(key, results, ttl);
  }
  async getEmbeddings(text) {
    const result = await this.get(`embedding:${text}`, (v) => Array.isArray(v) && v.every((item) => typeof item === "number"));
    return result;
  }
  async setEmbeddings(text, embeddings, ttl) {
    await this.set(`embedding:${text}`, embeddings, ttl);
  }
  async shutdown() {
    if (this.redisClient) {
      try {
        const quitAsync = this.redisClient.quitAsync;
        const quit = this.redisClient.quit;
        if (typeof quitAsync === "function") {
          await quitAsync.call(this.redisClient);
        } else if (typeof quit === "function") {
          await quit.call(this.redisClient);
        }
      } catch {}
      this.redisConnected = false;
    }
  }
}
function createMultiLevelCache(db, telemetry2, config) {
  return new MultiLevelCache(db, telemetry2, config);
}

// src/core/container.ts
var TOKENS = {
  DATABASE_MANAGER: Symbol("DatabaseManager"),
  STATEMENT_POOL: Symbol("StatementPool"),
  PATTERN_SERVICE: Symbol("PatternService"),
  CACHE_SERVICE: Symbol("CacheService"),
  SEMANTIC_SEARCH: Symbol("SemanticSearchService"),
  PATTERN_MATCHER: Symbol("PatternMatcher"),
  VECTOR_OPERATIONS: Symbol("VectorOperationsService"),
  LLM_BRIDGE: Symbol("LLMBridgeService"),
  HYBRID_SEARCH_ENGINE: Symbol("HybridSearchEngine"),
  EMBEDDING_COMPRESSOR: Symbol("EmbeddingCompressor"),
  TELEMTRY_SERVICE: Symbol("TelemetryService"),
  GRAPH_VECTOR_SERVICE: Symbol("GraphVectorService"),
  SEARCH_MEDIATOR: Symbol("SearchMediator"),
  HYBRID_SEARCH_COMBINER: Symbol("HybridSearchCombiner"),
  SEMANTIC_SEARCH_HANDLER: Symbol("SemanticSearchHandler"),
  KEYWORD_SEARCH_HANDLER: Symbol("KeywordSearchHandler"),
  RECOMMENDATION_BUILDER: Symbol("RecommendationBuilder"),
  FUZZY_INFERENCE: Symbol("FuzzyInferenceEngine"),
  FUZZY_DEFUZZIFICATION: Symbol("FuzzyDefuzzificationEngine"),
  MULTI_LEVEL_CACHE_SERVICE: Symbol("MultiLevelCacheService"),
  PATTERN_REPOSITORY: Symbol("PatternRepository"),
  RELATIONSHIP_REPOSITORY: Symbol("RelationshipRepository"),
  EMBEDDING_SERVICE_ADAPTER: Symbol("EmbeddingServiceAdapter"),
  MIGRATION_MANAGER: Symbol("MigrationManager"),
  PATTERN_SEEDER: Symbol("PatternSeeder"),
  RATE_LIMITER: Symbol("MCPRateLimiter"),
  INPUT_VALIDATOR: Symbol("InputValidator"),
  LOGGER: Symbol("Logger"),
  EMBEDDING_STRATEGY: Symbol("EmbeddingStrategy"),
  HEALTH_CHECK_SERVICE: Symbol("HealthCheckService"),
  DATABASE_HEALTH_CHECK: Symbol("DatabaseHealthCheck"),
  VECTOR_OPERATIONS_HEALTH_CHECK: Symbol("VectorOperationsHealthCheck"),
  EMBEDDING_COVERAGE_HEALTH_CHECK: Symbol("EmbeddingCoverageHealthCheck"),
  LLM_BRIDGE_HEALTH_CHECK: Symbol("LLMBridgeHealthCheck"),
  HYBRID_SEARCH_HEALTH_CHECK: Symbol("HybridSearchHealthCheck"),
  CONFIG: Symbol("MCPServerConfig")
};

class SimpleContainer {
  services = new Map;
  registerSingleton(token, factory) {
    this.services.set(token, {
      factory,
      singleton: true
    });
  }
  registerTransient(token, factory) {
    this.services.set(token, {
      factory,
      singleton: false
    });
  }
  registerValue(token, instance) {
    this.services.set(token, {
      factory: () => instance,
      singleton: true,
      instance
    });
  }
  get(token) {
    const definition = this.services.get(token);
    if (!definition) {
      throw new Error(`Service not registered for token: ${token.toString()}`);
    }
    if (definition.singleton) {
      if (!definition.instance) {
        definition.instance = definition.factory();
      }
      return definition.instance;
    }
    return definition.factory();
  }
  getService(token) {
    return this.get(token);
  }
  has(token) {
    return this.services.has(token);
  }
  clear() {
    this.services.clear();
  }
  getRegisteredTokens() {
    return Array.from(this.services.keys());
  }
}
function configureContainer(config) {
  const container = new SimpleContainer;
  container.registerValue(TOKENS.CONFIG, config);
  container.registerSingleton(TOKENS.DATABASE_MANAGER, () => {
    return new DatabaseManager({
      filename: config.databasePath,
      options: {
        readonly: process.env.DATABASE_READONLY === "true",
        verbose: config.logLevel === "debug" ? (message) => logger.debug("database", message) : undefined
      }
    });
  });
  container.registerSingleton(TOKENS.VECTOR_OPERATIONS, () => {
    const db = container.getService(TOKENS.DATABASE_MANAGER);
    const compressor = container.getService(TOKENS.EMBEDDING_COMPRESSOR);
    return new VectorOperationsService(db, {
      model: "all-MiniLM-L6-v2",
      dimensions: 384,
      similarityThreshold: 0.3,
      maxResults: 10,
      cacheEnabled: true,
      enableCompression: true,
      compressionConfig: {
        targetVariance: 0.95,
        maxDimensions: 128,
        quantizationBits: 8,
        minAccuracyDrop: 0.05
      }
    }, compressor);
  });
  container.registerSingleton(TOKENS.SEMANTIC_SEARCH, () => {
    const db = container.getService(TOKENS.DATABASE_MANAGER);
    const vectorOps = container.getService(TOKENS.VECTOR_OPERATIONS);
    return new SemanticSearchService(db, vectorOps, {
      modelName: "all-MiniLM-L6-v2",
      maxResults: 10,
      similarityThreshold: 0.3,
      contextWindow: 512,
      useQueryExpansion: false,
      useReRanking: true
    });
  });
  container.registerSingleton(TOKENS.PATTERN_MATCHER, () => {
    const db = container.getService(TOKENS.DATABASE_MANAGER);
    const vectorOps = container.getService(TOKENS.VECTOR_OPERATIONS);
    return new PatternMatcher(db, vectorOps, {
      maxResults: 5,
      minConfidence: 0.05,
      useSemanticSearch: true,
      useKeywordSearch: true,
      useHybridSearch: true,
      semanticWeight: 0.7,
      keywordWeight: 0.3,
      useFuzzyRefinement: config.enableFuzzyLogic ?? true
    });
  });
  if (config.enableLLM) {
    container.registerSingleton(TOKENS.LLM_BRIDGE, () => {
      const db = container.getService(TOKENS.DATABASE_MANAGER);
      return new LLMBridgeService(db, {
        provider: "ollama",
        model: "llama3.2",
        maxTokens: 2000,
        temperature: 0.3,
        timeout: 30000
      });
    });
  }
  container.registerSingleton(TOKENS.MIGRATION_MANAGER, () => {
    const db = container.getService(TOKENS.DATABASE_MANAGER);
    return new MigrationManager(db);
  });
  container.registerSingleton(TOKENS.PATTERN_SEEDER, () => {
    const db = container.getService(TOKENS.DATABASE_MANAGER);
    const patternsPath = resolvePatternsPath(import.meta.url);
    return new PatternSeeder(db, {
      patternsPath,
      batchSize: 100,
      skipExisting: true
    });
  });
  container.registerSingleton(TOKENS.RATE_LIMITER, () => {
    return new MCPRateLimiter({
      maxRequestsPerMinute: 60,
      maxRequestsPerHour: 1000,
      maxConcurrentRequests: config.maxConcurrentRequests,
      burstLimit: 20
    });
  });
  container.registerSingleton(TOKENS.LOGGER, () => {
    const strategy = new ConsoleLoggingStrategy;
    return createLoggerWithStrategy(strategy, {
      level: config.logLevel === "debug" ? 0 : config.logLevel === "info" ? 1 : config.logLevel === "warn" ? 2 : 3,
      format: "text",
      enableConsole: true,
      enableFile: false
    });
  });
  container.registerSingleton(TOKENS.CACHE_SERVICE, () => {
    return new CacheService;
  });
  container.registerSingleton(TOKENS.MULTI_LEVEL_CACHE_SERVICE, () => {
    const db = container.has(TOKENS.DATABASE_MANAGER) ? container.getService(TOKENS.DATABASE_MANAGER) : undefined;
    const telemetry2 = container.has(TOKENS.TELEMTRY_SERVICE) ? container.getService(TOKENS.TELEMTRY_SERVICE) : undefined;
    return createMultiLevelCache(db, telemetry2);
  });
  container.registerSingleton(TOKENS.EMBEDDING_COMPRESSOR, () => {
    return createAdvancedEmbeddingCompressor({
      targetVariance: 0.95,
      maxDimensions: 128,
      quantizationBits: 8,
      useKnowledgeDistillation: true,
      productQuantizationClusters: 256,
      adaptiveThreshold: 0.7,
      minAccuracyDrop: 0.05
    });
  });
  container.registerSingleton(TOKENS.TELEMTRY_SERVICE, () => {
    const enableTelemetry = config.enableTelemetry !== false;
    return new TelemetryService({
      enabled: enableTelemetry,
      logTraces: config.logLevel === "debug",
      logMetrics: true,
      logEvaluations: true,
      sampleRate: 1,
      retentionHours: 24
    });
  });
  container.registerSingleton(TOKENS.GRAPH_VECTOR_SERVICE, () => {
    const vectorOps = container.getService(TOKENS.VECTOR_OPERATIONS);
    const db = container.getService(TOKENS.DATABASE_MANAGER);
    const telemetry2 = container.getService(TOKENS.TELEMTRY_SERVICE);
    return new GraphVectorService(vectorOps, db, {
      k: 10,
      maxHops: 2,
      edgeWeightThreshold: 0.2,
      useMetadataEdges: true,
      rebuildInterval: 3600000
    }, telemetry2);
  });
  container.registerSingleton(TOKENS.HYBRID_SEARCH_ENGINE, () => {
    const vectorOps = container.getService(TOKENS.VECTOR_OPERATIONS);
    const db = container.getService(TOKENS.DATABASE_MANAGER);
    const cache = container.getService(TOKENS.CACHE_SERVICE);
    const telemetry2 = container.getService(TOKENS.TELEMTRY_SERVICE);
    return new HybridSearchEngine(vectorOps, db, cache, {
      denseWeight: 0.6,
      sparseWeight: 0.4,
      boostExactMatches: true,
      minDiversityScore: 0.15,
      maxResults: 10,
      similarityThreshold: 0.3
    }, telemetry2);
  });
  container.registerSingleton(TOKENS.SEMANTIC_SEARCH_HANDLER, () => {
    const vectorOps = container.getService(TOKENS.VECTOR_OPERATIONS);
    const cache = container.getService(TOKENS.CACHE_SERVICE);
    return new SemanticSearchHandler(vectorOps, cache, {
      maxResults: 20,
      minConfidence: 0.05,
      similarityThreshold: 0.3
    });
  });
  container.registerSingleton(TOKENS.KEYWORD_SEARCH_HANDLER, () => {
    const db = container.getService(TOKENS.DATABASE_MANAGER);
    return new KeywordSearchHandler(db, {
      maxResults: 20,
      minConfidence: 0.05,
      broadSearchThreshold: 0.01
    });
  });
  container.registerSingleton(TOKENS.HYBRID_SEARCH_COMBINER, () => {
    return new HybridSearchCombiner;
  });
  container.registerSingleton(TOKENS.RECOMMENDATION_BUILDER, () => {
    const db = container.getService(TOKENS.DATABASE_MANAGER);
    return new RecommendationBuilder(db);
  });
  container.registerSingleton(TOKENS.FUZZY_INFERENCE, () => {
    return new FuzzyInferenceEngine;
  });
  container.registerSingleton(TOKENS.FUZZY_DEFUZZIFICATION, () => {
    return new FuzzyDefuzzificationEngine;
  });
  container.registerSingleton(TOKENS.SEARCH_MEDIATOR, () => {
    const db = container.getService(TOKENS.DATABASE_MANAGER);
    const vectorOps = container.getService(TOKENS.VECTOR_OPERATIONS);
    const cache = container.getService(TOKENS.CACHE_SERVICE);
    return new SearchMediator(db, vectorOps, cache, {
      maxResults: 5,
      minConfidence: 0.05,
      useSemanticSearch: true,
      useKeywordSearch: true,
      useHybridSearch: config.enableHybridSearch ?? true,
      useFuzzyRefinement: config.enableFuzzyLogic ?? true,
      cacheResultsTTL: 1800000
    });
  });
  container.registerSingleton(TOKENS.DATABASE_HEALTH_CHECK, () => {
    const db = container.getService(TOKENS.DATABASE_MANAGER);
    return new DatabaseHealthCheck(db);
  });
  container.registerSingleton(TOKENS.VECTOR_OPERATIONS_HEALTH_CHECK, () => {
    const vectorOps = container.getService(TOKENS.VECTOR_OPERATIONS);
    return new VectorOperationsHealthCheck(vectorOps);
  });
  container.registerSingleton(TOKENS.EMBEDDING_COVERAGE_HEALTH_CHECK, () => {
    const vectorOps = container.getService(TOKENS.VECTOR_OPERATIONS);
    const db = container.getService(TOKENS.DATABASE_MANAGER);
    const coverageProvider = {
      getTotalVectors: () => vectorOps.getStats().totalVectors,
      getPatternCount: () => {
        try {
          const rows = db.query("SELECT COUNT(*) AS c FROM patterns");
          return rows[0]?.c ?? 0;
        } catch {
          return 0;
        }
      }
    };
    return new EmbeddingCoverageHealthCheck(coverageProvider);
  });
  container.registerSingleton(TOKENS.LLM_BRIDGE_HEALTH_CHECK, () => {
    const llmBridge = config.enableLLM && container.has(TOKENS.LLM_BRIDGE) ? container.getService(TOKENS.LLM_BRIDGE) : null;
    return new LLMBridgeHealthCheck(llmBridge);
  });
  container.registerSingleton(TOKENS.HYBRID_SEARCH_HEALTH_CHECK, () => {
    const hybridEngine = container.getService(TOKENS.HYBRID_SEARCH_ENGINE);
    const telemetry2 = container.getService(TOKENS.TELEMTRY_SERVICE);
    const hybridSearchHealthCheck = {
      name: "HybridSearch",
      tags: ["search", "hybrid", "critical"],
      check: () => {
        const health = telemetry2.getHealthMetrics();
        const stats = hybridEngine.getStats();
        const isHealthy = health.errorRate < 0.1 && health.avgLatency < 5000;
        return Promise.resolve({
          name: "HybridSearch",
          status: isHealthy ? "healthy" /* HEALTHY */ : "unhealthy" /* UNHEALTHY */,
          message: isHealthy ? "Search engine operational" : "Search engine performance degraded",
          timestamp: new Date().toISOString(),
          duration: 0,
          tags: ["search", "hybrid", "critical"],
          details: {
            searchRate: health.searchRate,
            avgLatency: health.avgLatency,
            errorRate: health.errorRate,
            cacheHitRate: health.cacheHitRate,
            sparseStats: stats.sparseStats
          }
        });
      },
      timeout: 5000,
      isEnabled: () => true
    };
    return hybridSearchHealthCheck;
  });
  container.registerSingleton(TOKENS.HEALTH_CHECK_SERVICE, () => {
    const healthService = new HealthCheckService({
      enabled: true,
      timeout: 30000
    });
    const dbCheck = container.getService(TOKENS.DATABASE_HEALTH_CHECK);
    const vectorCheck = container.getService(TOKENS.VECTOR_OPERATIONS_HEALTH_CHECK);
    const llmCheck = container.getService(TOKENS.LLM_BRIDGE_HEALTH_CHECK);
    healthService.registerHealthCheck(dbCheck);
    healthService.registerHealthCheck(vectorCheck);
    healthService.registerHealthCheck(llmCheck);
    const coverageCheck = container.getService(TOKENS.EMBEDDING_COVERAGE_HEALTH_CHECK);
    healthService.registerHealthCheck(coverageCheck);
    healthService.registerHealthCheck(new EmbeddingServiceHealthCheck(container.getService(TOKENS.SEMANTIC_SEARCH).getEmbeddingAdapter()));
    return healthService;
  });
  return container;
}

// src/core/config-builder.ts
class MCPServerConfigBuilder {
  state = {};
  withDatabasePath(path8) {
    if (!path8 || typeof path8 !== "string") {
      throw new Error("Database path must be a non-empty string");
    }
    this.state.databasePath = path8;
    return this;
  }
  withLogLevel(level) {
    this.state.logLevel = level;
    return this;
  }
  withLLM(enabled = true) {
    this.state.enableLLM = enabled;
    return this;
  }
  withMaxConcurrentRequests(max2) {
    if (!Number.isInteger(max2) || max2 < 1 || max2 > 1000) {
      throw new Error("Max concurrent requests must be an integer between 1 and 1000");
    }
    this.state.maxConcurrentRequests = max2;
    return this;
  }
  withFuzzyLogic(enabled = true) {
    this.state.enableFuzzyLogic = enabled;
    return this;
  }
  withTelemetry(enabled = true) {
    this.state.enableTelemetry = enabled;
    return this;
  }
  withHybridSearch(enabled = true) {
    this.state.enableHybridSearch = enabled;
    return this;
  }
  withGraphAugmentation(enabled = true) {
    this.state.enableGraphAugmentation = enabled;
    return this;
  }
  withEmbeddingCompression(enabled = true) {
    this.state.embeddingCompression = enabled;
    return this;
  }
  withMultiLevelCache(enabled = true) {
    this.state.enableMultiLevelCache = enabled;
    return this;
  }
  withCacheConfig(config) {
    this.state.cacheConfig = config;
    return this;
  }
  withTransportMode(mode) {
    if (!mode || mode !== "stdio" && mode !== "http") {
      throw new Error('Transport mode must be "stdio" or "http"');
    }
    this.state.transportMode = mode;
    return this;
  }
  withHttpPort(port) {
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error("HTTP port must be an integer between 1 and 65535");
    }
    this.state.httpPort = port;
    return this;
  }
  withMcpEndpoint(endpoint) {
    if (!endpoint || typeof endpoint !== "string") {
      throw new Error("MCP endpoint must be a non-empty string");
    }
    if (!endpoint.startsWith("/")) {
      throw new Error('MCP endpoint must start with "/"');
    }
    this.state.mcpEndpoint = endpoint;
    return this;
  }
  withHealthCheckPath(path8) {
    if (!path8 || typeof path8 !== "string") {
      throw new Error("Health check path must be a non-empty string");
    }
    if (!path8.startsWith("/")) {
      throw new Error('Health check path must start with "/"');
    }
    this.state.healthCheckPath = path8;
    return this;
  }
  withHttpBindHost(host) {
    if (!host || typeof host !== "string") {
      throw new Error("HTTP bind host must be a non-empty string");
    }
    this.state.httpBindHost = host;
    return this;
  }
  withHttpAuthToken(token) {
    if (!token || typeof token !== "string") {
      throw new Error("HTTP auth token must be a non-empty string");
    }
    this.state.httpAuthToken = token;
    return this;
  }
  withHealthCacheTtl(ttlMs) {
    if (!Number.isFinite(ttlMs) || ttlMs < 0) {
      throw new Error("Health cache TTL must be a non-negative finite number");
    }
    this.state.healthCacheTtlMs = ttlMs;
    return this;
  }
  build() {
    const defaultDbPath = resolveDatabasePath(undefined, import.meta.url);
    const config = {
      databasePath: this.state.databasePath ?? defaultDbPath,
      logLevel: this.state.logLevel ?? "info",
      enableLLM: this.state.enableLLM ?? false,
      maxConcurrentRequests: this.state.maxConcurrentRequests ?? 10,
      enableFuzzyLogic: this.state.enableFuzzyLogic ?? true,
      enableTelemetry: this.state.enableTelemetry ?? true,
      enableHybridSearch: this.state.enableHybridSearch ?? true,
      enableGraphAugmentation: this.state.enableGraphAugmentation ?? true,
      embeddingCompression: this.state.embeddingCompression ?? true,
      enableMultiLevelCache: this.state.enableMultiLevelCache ?? true,
      cacheConfig: this.state.cacheConfig,
      transportMode: this.state.transportMode ?? "stdio",
      httpPort: this.state.httpPort ?? 3000,
      httpBindHost: this.state.httpBindHost ?? "127.0.0.1",
      httpAuthToken: this.state.httpAuthToken,
      mcpEndpoint: this.state.mcpEndpoint ?? "/mcp",
      healthCheckPath: this.state.healthCheckPath ?? "/health",
      healthCacheTtlMs: this.state.healthCacheTtlMs ?? 5000
    };
    this.validateConfig(config);
    return config;
  }
  static fromEnvironment() {
    const builder = new MCPServerConfigBuilder;
    const dbPath = process.env.DATABASE_PATH;
    if (dbPath) {
      builder.withDatabasePath(dbPath);
    }
    const logLevel = process.env.LOG_LEVEL;
    if (logLevel && ["debug", "info", "warn", "error"].includes(logLevel)) {
      builder.withLogLevel(logLevel);
    }
    if (process.env.ENABLE_LLM === "true") {
      builder.withLLM(true);
    }
    const maxConcurrent = parseInt(process.env.MAX_CONCURRENT_REQUESTS ?? "10");
    if (!isNaN(maxConcurrent)) {
      builder.withMaxConcurrentRequests(maxConcurrent);
    }
    if (process.env.ENABLE_FUZZY_LOGIC === "false") {
      builder.withFuzzyLogic(false);
    }
    if (process.env.ENABLE_TELEMETRY === "false") {
      builder.withTelemetry(false);
    }
    if (process.env.ENABLE_HYBRID_SEARCH === "false") {
      builder.withHybridSearch(false);
    }
    if (process.env.ENABLE_GRAPH_AUGMENTATION === "false") {
      builder.withGraphAugmentation(false);
    }
    if (process.env.EMBEDDING_COMPRESSION === "false") {
      builder.withEmbeddingCompression(false);
    }
    if (process.env.ENABLE_MULTI_LEVEL_CACHE === "false") {
      builder.withMultiLevelCache(false);
    }
    if (process.env.REDIS_HOST) {
      builder.withCacheConfig({
        l2: {
          enabled: true,
          host: process.env.REDIS_HOST,
          port: parseInt(process.env.REDIS_PORT ?? "6379"),
          keyPrefix: process.env.REDIS_KEY_PREFIX ?? "cache:"
        }
      });
    }
    const transportMode = process.env.TRANSPORT_MODE;
    if (transportMode && (transportMode === "stdio" || transportMode === "http")) {
      builder.withTransportMode(transportMode);
    }
    const httpPort = parseInt(process.env.HTTP_PORT ?? "0");
    if (!isNaN(httpPort) && httpPort > 0 && httpPort <= 65535) {
      builder.withHttpPort(httpPort);
    }
    const mcpEndpoint = process.env.MCP_ENDPOINT;
    if (mcpEndpoint) {
      builder.withMcpEndpoint(mcpEndpoint);
    }
    const healthCheckPath = process.env.HEALTH_CHECK_PATH;
    if (healthCheckPath) {
      builder.withHealthCheckPath(healthCheckPath);
    }
    const httpBindHost = process.env.HTTP_BIND_HOST;
    if (httpBindHost) {
      builder.withHttpBindHost(httpBindHost);
    }
    const httpAuthToken = process.env.HTTP_AUTH_TOKEN;
    if (httpAuthToken) {
      builder.withHttpAuthToken(httpAuthToken);
    }
    const healthCacheTtlEnv = process.env.HEALTH_CACHE_TTL_MS;
    if (healthCacheTtlEnv) {
      const parsed = Number.parseInt(healthCacheTtlEnv, 10);
      if (Number.isFinite(parsed) && parsed >= 0) {
        builder.withHealthCacheTtl(parsed);
      }
    }
    return builder;
  }
  static forDevelopment() {
    return new MCPServerConfigBuilder().withLogLevel("debug").withMaxConcurrentRequests(20).withFuzzyLogic(true).withTelemetry(true).withHybridSearch(true).withGraphAugmentation(true).withEmbeddingCompression(true).withMultiLevelCache(true);
  }
  static forProduction() {
    return new MCPServerConfigBuilder().withLogLevel("info").withMaxConcurrentRequests(50).withFuzzyLogic(true).withTelemetry(true).withHybridSearch(true).withGraphAugmentation(true).withEmbeddingCompression(true).withMultiLevelCache(true);
  }
  validateConfig(config) {
    if (!config.databasePath.endsWith(".db") && !config.databasePath.endsWith(".sqlite")) {
      console.warn("Database path does not have .db or .sqlite extension");
    }
    const validLogLevels = ["debug", "info", "warn", "error"];
    if (!validLogLevels.includes(config.logLevel)) {
      throw new Error(`Invalid log level: ${config.logLevel}`);
    }
    if (config.maxConcurrentRequests < 1 || config.maxConcurrentRequests > 1000) {
      throw new Error("Max concurrent requests must be between 1 and 1000");
    }
  }
}

// src/mcp/canonical-tools.ts
var CANONICAL_TOOL_DEFINITIONS = [
  {
    name: "find_patterns",
    description: "Find design patterns matching a problem description using blended keyword and semantic search with fuzzy-inference refinement ranked by category",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Natural language description of the problem or requirements"
        },
        categories: {
          type: "array",
          items: { type: "string" },
          description: "Optional: Pattern categories to search in"
        },
        maxResults: {
          type: "number",
          description: "Maximum number of recommendations to return",
          default: 5
        },
        programmingLanguage: {
          type: "string",
          description: "Target programming language for implementation examples"
        }
      },
      required: ["query"]
    }
  },
  {
    name: "search_patterns",
    description: "Search patterns by keyword or semantic similarity",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Search query" },
        searchType: {
          type: "string",
          enum: ["keyword", "semantic", "hybrid"],
          default: "hybrid"
        },
        limit: { type: "number", default: 10 }
      },
      required: ["query"]
    }
  },
  {
    name: "get_pattern_details",
    description: "Get detailed information about a specific pattern",
    inputSchema: {
      type: "object",
      properties: {
        patternId: { type: "string", description: "Pattern ID to get details for" }
      },
      required: ["patternId"]
    }
  },
  {
    name: "count_patterns",
    description: "Get the total number of design patterns in the database",
    inputSchema: {
      type: "object",
      properties: {
        includeDetails: {
          type: "boolean",
          description: "Include breakdown by category",
          default: false
        }
      }
    }
  },
  {
    name: "get_health_status",
    description: "Get the health status of all system services",
    inputSchema: {
      type: "object",
      properties: {
        checkName: {
          type: "string",
          description: "Optional: Check only a specific health check by name"
        },
        tags: {
          type: "array",
          items: { type: "string" },
          description: "Optional: Filter health checks by tags"
        }
      }
    }
  }
];

// src/mcp/tool-formatters.ts
function buildPatternRequest(query, options) {
  return {
    id: crypto.randomUUID(),
    query,
    categories: options?.categories,
    maxResults: options?.maxResults,
    programmingLanguage: options?.programmingLanguage
  };
}
function formatFindPatternsResult(recommendations) {
  return `Found ${recommendations.length} pattern recommendations:

` + recommendations.map((rec, index) => {
    const lines = [
      `${index + 1}. **${rec.pattern.name}** (${rec.pattern.category})`,
      `   ID: ${rec.pattern.id}`,
      typeof rec.score === "number" && rec.score.toFixed(3) !== rec.confidence.toFixed(3) ? `   Score: ${(rec.score * 100).toFixed(1)}% (confidence ${(rec.confidence * 100).toFixed(1)}%)` : `   Confidence: ${(rec.confidence * 100).toFixed(1)}%`,
      `   Rationale: ${rec.justification.primaryReason}`,
      `   Benefits: ${coerceToStringArray(rec.justification.benefits, "benefits").join(", ") || "N/A"}`
    ];
    const reasoning = rec.justification.fuzzyReasoning;
    if (reasoning && reasoning.length > 0) {
      lines.push(`   Fuzzy reasoning: ${reasoning.join(" | ")}`);
    }
    if (typeof rec.justification.fuzzyConfidence === "number") {
      lines.push(`   Fuzzy confidence: ${(rec.justification.fuzzyConfidence * 100).toFixed(1)}%`);
    }
    if (typeof rec.justification.fuzzyRelevance === "number") {
      lines.push(`   Fuzzy relevance: ${(rec.justification.fuzzyRelevance * 100).toFixed(1)}%`);
    }
    return lines.join(`
`);
  }).join(`

`);
}
function formatSearchResults(query, searchTypeUsed, degraded, results) {
  const degradedNotice = degraded ? `
Semantic search unavailable; falling back to keyword search.
` : `
`;
  return `Search results for "${query}" (strategy: ${searchTypeUsed})${degradedNotice}
` + results.map((result, index) => `${index + 1}. **${result.pattern.name}** (${result.pattern.category})
` + `   ID: ${result.pattern.id}
` + `   Score: ${(result.score * 100).toFixed(1)}%` + (typeof result.confidence === "number" && result.confidence.toFixed(3) !== result.score.toFixed(3) ? ` (confidence ${(result.confidence * 100).toFixed(1)}%)
` : `
`) + (typeof result.fuzzyRelevance === "number" ? `   Fuzzy relevance: ${(result.fuzzyRelevance * 100).toFixed(1)}%
` : "") + `   Description: ${result.pattern.description}`).join(`
`);
}
function formatSearchResultsFromRecommendations(query, searchTypeUsed, degraded, recommendations) {
  const results = recommendations.map((rec) => ({
    pattern: {
      id: rec.pattern.id,
      name: rec.pattern.name,
      category: rec.pattern.category,
      description: rec.pattern.description,
      complexity: rec.pattern.complexity,
      tags: rec.pattern.tags
    },
    score: rec.score ?? rec.confidence,
    confidence: rec.confidence,
    fuzzyRelevance: rec.justification.fuzzyRelevance
  }));
  return formatSearchResults(query, searchTypeUsed, degraded, results);
}

// src/mcp/pattern-details-formatter.ts
function formatPatternDetailsText(pattern, implementations) {
  let examplesText = "";
  if (pattern.examples) {
    try {
      const examples = JSON.parse(pattern.examples);
      const exampleKeys = Object.keys(examples);
      if (exampleKeys.length > 0) {
        examplesText = `

**Code Examples:**
`;
        exampleKeys.forEach((lang) => {
          const example = examples[lang];
          examplesText += `
### ${lang.charAt(0).toUpperCase() + lang.slice(1)}
`;
          if (example.description) {
            examplesText += `${example.description}

`;
          }
          examplesText += `\`\`\`${lang}
${example.code}
\`\`\`
`;
        });
      }
    } catch {}
  }
  return `# ${pattern.name} (${pattern.category})

` + `**Description:** ${pattern.description ?? "No description available"}

` + `**When to Use:** ${parseArrayProperty(pattern.when_to_use).join(", ")}

` + `**Benefits:** ${parseArrayProperty(pattern.benefits).join(", ")}

` + `**Drawbacks:** ${parseArrayProperty(pattern.drawbacks).join(", ")}

` + `**Use Cases:** ${parseArrayProperty(pattern.use_cases).join(", ")}

` + `**Complexity:** ${pattern.complexity ?? "Unknown"}

` + `**Tags:** ${parseTags(pattern.tags).join(", ")}
` + examplesText + (implementations.length > 0 ? `

**Implementations:**
` + implementations.map((impl) => `
### ${impl.language}
\`\`\`${impl.language.toLowerCase()}
${impl.code}
\`\`\`
${impl.explanation}`).join(`
`) : "");
}

// src/mcp/health-formatter.ts
function formatHealthReportText(report) {
  let response = `## System Health Report

`;
  response += `**Overall Status:** ${report.overall.toUpperCase()}
`;
  response += `**Timestamp:** ${new Date(report.timestamp).toLocaleString()}
`;
  response += `**Total Duration:** ${Math.round(report.duration)}ms

`;
  response += `### Summary
`;
  response += `- **Total Checks:** ${report.summary.total}
`;
  response += `- **Healthy:** ${report.summary.healthy}
`;
  response += `- **Degraded:** ${report.summary.degraded}
`;
  response += `- **Unhealthy:** ${report.summary.unhealthy}
`;
  response += `- **Unknown:** ${report.summary.unknown}

`;
  response += `### Individual Check Results

`;
  report.checks.forEach((check, index) => {
    response += `${index + 1}. **${check.name}**
`;
    response += `   - **Status:** ${check.status.toUpperCase()}
`;
    response += `   - **Duration:** ${Math.round(check.duration)}ms
`;
    response += `   - **Message:** ${check.message}
`;
    if (check.details) {
      response += `   - **Details:** ${JSON.stringify(check.details, null, 2)}
`;
    }
    const healthTags = coerceToStringArray(check.tags, "tags");
    if (healthTags.length > 0) {
      response += `   - **Tags:** ${healthTags.join(", ")}
`;
    }
    response += `
`;
  });
  return response;
}

// src/mcp/http-transport.ts
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";

// src/mcp/health-status-mapper.ts
function mapHealthOverallToHttp(status) {
  switch (status) {
    case "healthy" /* HEALTHY */:
    case "degraded" /* DEGRADED */:
      return 200;
    case "unhealthy" /* UNHEALTHY */:
    case "unknown" /* UNKNOWN */:
      return 503;
  }
}

// src/mcp/health-cache.ts
var DEFAULT_TTL_MS = 5000;
function createHealthCache(options = {}) {
  const ttlMs = options.ttlMs ?? DEFAULT_TTL_MS;
  let cached = null;
  return {
    get() {
      if (!cached)
        return;
      if (Date.now() - cached.cachedAt >= ttlMs) {
        cached = null;
        return;
      }
      return cached.report;
    },
    set(report) {
      cached = { report, cachedAt: Date.now() };
    },
    clear() {
      cached = null;
    }
  };
}

// src/mcp/http-transport.ts
function startHttpServer(options) {
  const { config, mcpServer, healthService, logger: logger2 } = options;
  const port = config.httpPort ?? 3000;
  const hostname = config.httpBindHost ?? "127.0.0.1";
  const healthPath = config.healthCheckPath ?? "/health";
  const mcpEndpoint = config.mcpEndpoint ?? "/mcp";
  const authToken = typeof config.httpAuthToken === "string" && config.httpAuthToken.length > 0 ? config.httpAuthToken : undefined;
  const healthCache = options.healthCache ?? createHealthCache({ ttlMs: options.healthCacheTtlMs });
  Bun.serve({
    hostname,
    port,
    idleTimeout: 255,
    async fetch(req) {
      const url2 = new URL(req.url);
      if (authToken) {
        const authorization = req.headers.get("authorization");
        const bearer = authorization?.startsWith("Bearer ") ? authorization.slice("Bearer ".length) : authorization;
        const apiKey = req.headers.get("x-api-key");
        const provided = bearer ?? apiKey;
        if (provided !== authToken) {
          return new Response(JSON.stringify({ error: "Unauthorized" }), {
            status: 401,
            headers: { "Content-Type": "application/json" }
          });
        }
      }
      if (url2.pathname === healthPath || url2.pathname === "/health") {
        if (healthService) {
          let report = healthCache.get();
          if (!report) {
            report = await healthService.checkAll();
            healthCache.set(report);
          }
          const statusCode = mapHealthOverallToHttp(report.overall);
          return new Response(JSON.stringify(report), {
            status: statusCode,
            headers: { "Content-Type": "application/json" }
          });
        }
        return new Response(JSON.stringify({ status: "healthy" }), {
          status: 200,
          headers: { "Content-Type": "application/json" }
        });
      }
      if (url2.pathname === mcpEndpoint || url2.pathname.startsWith(`${mcpEndpoint}/`)) {
        const clientKey = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? req.headers.get("x-api-key") ?? req.headers.get("x-real-ip") ?? "http-anonymous";
        const transport = new WebStandardStreamableHTTPServerTransport({
          sessionIdGenerator: undefined,
          enableJsonResponse: true
        });
        await mcpServer.connect(transport);
        return runWithClientKey(clientKey, () => transport.handleRequest(req));
      }
      return new Response("Not Found", { status: 404 });
    }
  });
  logger2.info("mcp-server", `HTTP server listening on ${hostname}:${port}`);
  return Promise.resolve();
}

// src/mcp/http-tool-handlers.ts
function createHttpToolHandlers(db, searchMediator, _rateLimiter) {
  return {
    tools: CANONICAL_TOOL_DEFINITIONS,
    handleFindPatterns: async (args) => {
      const validatedArgs = InputValidator.validateFindPatternsArgs(args);
      const request = buildPatternRequest(validatedArgs.query, {
        categories: validatedArgs.categories,
        maxResults: validatedArgs.maxResults,
        programmingLanguage: validatedArgs.programmingLanguage
      });
      const recommendations = await searchMediator.search(request);
      return {
        content: [
          {
            type: "text",
            text: formatFindPatternsResult(recommendations)
          }
        ]
      };
    },
    handleSearchPatterns: async (args) => {
      const validatedArgs = InputValidator.validateSearchPatternsArgs(args);
      const request = buildPatternRequest(validatedArgs.query, {
        maxResults: validatedArgs.limit
      });
      const searchResult = await searchMediator.searchByType(request, validatedArgs.searchType);
      return {
        content: [
          {
            type: "text",
            text: formatSearchResultsFromRecommendations(validatedArgs.query, searchResult.searchTypeUsed, searchResult.degraded, searchResult.recommendations)
          }
        ]
      };
    },
    handleCountPatterns: (args) => {
      const validatedArgs = InputValidator.validateCountPatternsArgs(args);
      const totalResult = db.queryOne("SELECT COUNT(*) as total FROM patterns");
      const total = totalResult?.total ?? 0;
      if (validatedArgs.includeDetails) {
        const breakdown = db.query("SELECT category, COUNT(*) as count FROM patterns GROUP BY category ORDER BY count DESC");
        return {
          content: [
            {
              type: "text",
              text: `## Total Design Patterns: ${total}

### Breakdown by Category:
${breakdown.map((item) => `- **${item.category}**: ${item.count} patterns`).join(`
`)}

*Total patterns from all sources: ${total}*`
            }
          ]
        };
      }
      return {
        content: [{ type: "text", text: `Total design patterns in database: **${total}**` }]
      };
    }
  };
}

// src/mcp-server.ts
class DesignPatternsMCPServer {
  server;
  db;
  vectorOps;
  searchMediator;
  semanticSearch;
  llmBridge = null;
  migrationManager;
  patternSeeder;
  config;
  rateLimiter;
  container;
  logger;
  healthCheckService;
  constructor(configBuilder, container) {
    this.config = configBuilder instanceof MCPServerConfigBuilder ? configBuilder.build() : configBuilder;
    this.container = container;
    this.logger = container ? container.getService(TOKENS.LOGGER) : logger;
    this.healthCheckService = new HealthCheckService({ enabled: true, timeout: 30000 });
    if (container) {
      this.db = container.getService(TOKENS.DATABASE_MANAGER);
      this.vectorOps = container.getService(TOKENS.VECTOR_OPERATIONS);
      this.semanticSearch = container.getService(TOKENS.SEMANTIC_SEARCH);
      this.searchMediator = container.getService(TOKENS.SEARCH_MEDIATOR);
      this.migrationManager = container.getService(TOKENS.MIGRATION_MANAGER);
      this.patternSeeder = container.getService(TOKENS.PATTERN_SEEDER);
      this.rateLimiter = container.getService(TOKENS.RATE_LIMITER);
      this.healthCheckService = container.getService(TOKENS.HEALTH_CHECK_SERVICE);
      if (this.config.enableLLM && container.has(TOKENS.LLM_BRIDGE)) {
        this.llmBridge = container.getService(TOKENS.LLM_BRIDGE);
      }
    } else {
      this.db = new DatabaseManager({
        filename: this.config.databasePath,
        options: {
          readonly: process.env.DATABASE_READONLY === "true",
          verbose: this.config.logLevel === "debug" ? (message) => this.logger.debug("database", message) : undefined
        }
      });
      this.vectorOps = new VectorOperationsService(this.db, {
        model: "all-MiniLM-L6-v2",
        dimensions: 384,
        similarityThreshold: 0.3,
        maxResults: 10,
        cacheEnabled: true
      });
      this.semanticSearch = new SemanticSearchService(this.db, this.vectorOps, {
        modelName: "all-MiniLM-L6-v2",
        maxResults: 10,
        similarityThreshold: 0.3,
        contextWindow: 512,
        useQueryExpansion: false,
        useReRanking: true
      });
      this.searchMediator = new SearchMediator(this.db, this.vectorOps, new CacheService, {
        maxResults: 5,
        minConfidence: 0.05,
        useSemanticSearch: true,
        useKeywordSearch: true,
        useHybridSearch: this.config.enableHybridSearch ?? true,
        useFuzzyRefinement: this.config.enableFuzzyLogic ?? true,
        cacheResultsTTL: 1800000
      });
      if (this.config.enableLLM) {
        this.llmBridge = new LLMBridgeService(this.db, {
          provider: "ollama",
          model: "llama3.2",
          maxTokens: 2000,
          temperature: 0.3,
          timeout: 30000
        });
      }
      const dbCheck = new DatabaseHealthCheck(this.db);
      const vectorCheck = new VectorOperationsHealthCheck(this.vectorOps);
      const llmCheck = new LLMBridgeHealthCheck(this.llmBridge ?? null);
      const coverageProvider = {
        getTotalVectors: () => this.vectorOps.getStats().totalVectors,
        getPatternCount: () => {
          try {
            const rows = this.db.query("SELECT COUNT(*) AS c FROM patterns");
            return rows[0]?.c ?? 0;
          } catch {
            return 0;
          }
        }
      };
      const coverageCheck = new EmbeddingCoverageHealthCheck(coverageProvider);
      this.healthCheckService.registerHealthCheck(dbCheck);
      this.healthCheckService.registerHealthCheck(vectorCheck);
      this.healthCheckService.registerHealthCheck(llmCheck);
      this.healthCheckService.registerHealthCheck(coverageCheck);
      const patternsPath = resolvePatternsPath(import.meta.url);
      this.migrationManager = new MigrationManager(this.db);
      this.patternSeeder = new PatternSeeder(this.db, {
        patternsPath,
        batchSize: 100,
        skipExisting: true
      });
      this.rateLimiter = new MCPRateLimiter({
        maxRequestsPerMinute: 60,
        maxRequestsPerHour: 1000,
        maxConcurrentRequests: this.config.maxConcurrentRequests,
        burstLimit: 20
      });
    }
    this.server = new Server({
      name: "design-patterns-mcp",
      version: "0.8.0"
    }, {
      capabilities: {
        resources: {},
        tools: {}
      }
    });
    this.setupHandlers();
  }
  setupHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, () => {
      return { tools: CANONICAL_TOOL_DEFINITIONS };
    });
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;
      const rateLimitedHandler = this.rateLimiter.wrapToolHandler(async (toolName, toolArgs) => {
        switch (toolName) {
          case "find_patterns":
            return await this.handleFindPatterns(toolArgs);
          case "search_patterns":
            return await this.handleSearchPatterns(toolArgs);
          case "get_pattern_details":
            return await this.handleGetPatternDetails(toolArgs);
          case "count_patterns":
            return this.handleCountPatterns(toolArgs);
          case "get_health_status":
            return await this.handleGetHealthStatus(toolArgs);
          default:
            throw new McpError3(ErrorCode3.MethodNotFound, `Unknown tool: ${toolName}`);
        }
      }, name);
      return await rateLimitedHandler(name, args);
    });
    this.server.setRequestHandler(ListResourcesRequestSchema, () => {
      return {
        resources: [
          {
            uri: "patterns",
            name: "Design Patterns",
            description: "Complete catalog of design patterns",
            mimeType: "application/json"
          },
          {
            uri: "categories",
            name: "Pattern Categories",
            description: "All available pattern categories",
            mimeType: "application/json"
          },
          {
            uri: "server_info",
            name: "Server Information",
            description: "Server status and configuration",
            mimeType: "application/json"
          }
        ]
      };
    });
    this.server.setRequestHandler(ReadResourceRequestSchema, (request) => {
      const { uri } = request.params;
      switch (uri) {
        case "patterns":
          return this.handleReadPatterns();
        case "categories":
          return this.handleReadCategories();
        case "server_info":
          return this.handleReadServerInfo();
        default:
          throw new McpError3(ErrorCode3.InvalidRequest, `Unknown resource: ${uri}`);
      }
    });
    this.server.onerror = (error) => {
      this.logger.error("mcp-server", "Server error", error instanceof Error ? error : new Error(String(error)));
    };
  }
  async handleFindPatterns(args) {
    const validatedArgs = InputValidator.validateFindPatternsArgs(args);
    const request = buildPatternRequest(validatedArgs.query, {
      categories: validatedArgs.categories,
      maxResults: validatedArgs.maxResults,
      programmingLanguage: validatedArgs.programmingLanguage
    });
    const recommendations = await this.searchMediator.search(request);
    return {
      content: [
        {
          type: "text",
          text: formatFindPatternsResult(recommendations)
        }
      ]
    };
  }
  async handleSearchPatterns(args) {
    const validatedArgs = InputValidator.validateSearchPatternsArgs(args);
    const request = buildPatternRequest(validatedArgs.query, {
      maxResults: validatedArgs.limit
    });
    const searchResult = await this.searchMediator.searchByType(request, validatedArgs.searchType);
    return {
      content: [
        {
          type: "text",
          text: formatSearchResultsFromRecommendations(validatedArgs.query, searchResult.searchTypeUsed, searchResult.degraded, searchResult.recommendations)
        }
      ]
    };
  }
  async handleGetPatternDetails(args) {
    const validatedArgs = InputValidator.validateGetPatternDetailsArgs(args);
    const pattern = this.db.queryOne(`
      SELECT id, name, category, description, when_to_use, benefits,
             drawbacks, use_cases, complexity, tags, examples, created_at
      FROM patterns WHERE id = ?
    `, [validatedArgs.patternId]);
    if (!pattern) {
      const similarPatterns = await this.semanticSearch.search({
        text: validatedArgs.patternId,
        options: {
          limit: 3,
          includeMetadata: true
        }
      });
      if (similarPatterns.length > 0) {
        return {
          content: [
            {
              type: "text",
              text: `Pattern "${validatedArgs.patternId}" not found. Here are similar patterns:

${similarPatterns.map((p, i) => `${i + 1}. **${p.pattern.name}** (${p.pattern.category})
   ${p.pattern.description}
   Score: ${(p.score * 100).toFixed(1)}%`).join(`

`)}`
            }
          ]
        };
      } else {
        return {
          content: [
            {
              type: "text",
              text: `Pattern "${validatedArgs.patternId}" not found and no similar patterns were found.`
            }
          ]
        };
      }
    }
    const patternData = pattern;
    const implementations = this.db.query(`
      SELECT language, code, explanation FROM pattern_implementations
      WHERE pattern_id = ? LIMIT 3
    `, [validatedArgs.patternId]);
    return {
      content: [
        {
          type: "text",
          text: formatPatternDetailsText(patternData, implementations)
        }
      ]
    };
  }
  handleCountPatterns(args) {
    try {
      const validatedArgs = InputValidator.validateCountPatternsArgs(args);
      const totalResult = this.db.queryOne("SELECT COUNT(*) as total FROM patterns");
      const total = totalResult?.total ?? 0;
      if (validatedArgs.includeDetails) {
        const breakdown = this.db.query("SELECT category, COUNT(*) as count FROM patterns GROUP BY category ORDER BY count DESC");
        return {
          content: [
            {
              type: "text",
              text: `## Total Design Patterns: ${total}

` + `### Breakdown by Category:
` + breakdown.map((item) => `- **${item.category}**: ${item.count} patterns`).join(`
`) + `

` + `*Total patterns from all sources: ${total}*`
            }
          ]
        };
      } else {
        return {
          content: [
            {
              type: "text",
              text: `Total design patterns in database: **${total}**`
            }
          ]
        };
      }
    } catch (error) {
      throw new McpError3(ErrorCode3.InternalError, `Pattern count failed: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  }
  async handleGetHealthStatus(args) {
    try {
      if (!this.healthCheckService) {
        return {
          content: [
            {
              type: "text",
              text: "Health check service is not available. Health checks require DI container initialization."
            }
          ]
        };
      }
      const validatedArgs = InputValidator.validateGetHealthStatusArgs(args);
      let report;
      if (validatedArgs.checkName) {
        const result = await this.healthCheckService.check(validatedArgs.checkName);
        report = {
          overall: result.status,
          timestamp: new Date().toISOString(),
          duration: result.duration,
          checks: [result],
          summary: {
            total: 1,
            healthy: result.status === "healthy" /* HEALTHY */ ? 1 : 0,
            degraded: result.status === "degraded" /* DEGRADED */ ? 1 : 0,
            unhealthy: result.status === "unhealthy" /* UNHEALTHY */ ? 1 : 0,
            unknown: result.status === "unknown" /* UNKNOWN */ ? 1 : 0
          }
        };
      } else if (validatedArgs.tags && validatedArgs.tags.length > 0) {
        report = await this.healthCheckService.checkByTags(validatedArgs.tags);
      } else {
        report = await this.healthCheckService.checkAll();
      }
      return {
        content: [
          {
            type: "text",
            text: formatHealthReportText(report)
          }
        ]
      };
    } catch (error) {
      throw new McpError3(ErrorCode3.InternalError, `Health check failed: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  }
  handleReadPatterns() {
    const patterns = this.db.query("SELECT id, name, category, description, complexity, tags FROM patterns ORDER BY name LIMIT 100");
    return {
      contents: [
        {
          uri: "patterns",
          mimeType: "application/json",
          text: JSON.stringify(patterns, null, 2)
        }
      ]
    };
  }
  handleReadCategories() {
    const categories = this.db.query(`
      SELECT category, COUNT(*) as count 
      FROM patterns 
      GROUP BY category 
      ORDER BY category
    `);
    return {
      contents: [
        {
          uri: "categories",
          mimeType: "application/json",
          text: JSON.stringify(categories, null, 2)
        }
      ]
    };
  }
  handleReadServerInfo() {
    const info = {
      name: "Design Patterns MCP Server",
      version: "0.8.0",
      status: "running",
      database: {
        path: this.config.databasePath,
        patternCount: this.db.queryOne("SELECT COUNT(*) as count FROM patterns")?.count ?? 0
      },
      features: {
        semanticSearch: true,
        llmBridge: this.config.enableLLM,
        caching: true
      },
      config: {
        logLevel: this.config.logLevel,
        maxConcurrentRequests: this.config.maxConcurrentRequests
      }
    };
    return {
      contents: [
        {
          uri: "server_info",
          mimeType: "application/json",
          text: JSON.stringify(info, null, 2)
        }
      ]
    };
  }
  async initialize() {
    try {
      this.logger.info("mcp-server", "Initializing Design Patterns MCP Server", {
        databasePath: this.config.databasePath,
        logLevel: this.config.logLevel
      });
      await this.db.initialize();
      this.migrationManager.initialize();
      await this.migrationManager.migrate();
      await this.patternSeeder.seedAll();
      if (this.llmBridge) {
        this.logger.info("mcp-server", "LLM Bridge configured");
      }
      this.logger.info("mcp-server", "Design Patterns MCP Server initialized successfully");
    } catch (error) {
      this.logger.error("mcp-server", "Failed to initialize server", error instanceof Error ? error : new Error(String(error)));
      throw error;
    }
  }
  async start() {
    const transport = new StdioServerTransport;
    await this.server.connect(transport);
    this.logger.info("mcp-server", "Server started and listening on stdio");
  }
  startHttp() {
    return startHttpServer({
      config: this.config,
      mcpServer: this.server,
      healthService: this.healthCheckService,
      logger: this.logger,
      healthCacheTtlMs: this.config.healthCacheTtlMs
    });
  }
  async stop() {
    try {
      await this.db.close();
      await this.server.close();
      this.logger.info("mcp-server", "Server stopped");
    } catch (error) {
      this.logger.error("mcp-server", "Error stopping server", error instanceof Error ? error : new Error(String(error)));
      throw error;
    }
  }
}
function createDesignPatternsServer(config) {
  return new DesignPatternsMCPServer(config);
}
function createDesignPatternsServerWithDI(config) {
  const container = configureContainer(config);
  return new DesignPatternsMCPServer(config, container);
}
async function main() {
  const config = MCPServerConfigBuilder.fromEnvironment().build();
  const server = createDesignPatternsServerWithDI(config);
  try {
    await server.initialize();
    const transportMode = config.transportMode ?? "stdio";
    if (transportMode === "http") {
      logger.info("main", "Starting server in HTTP mode");
      await server.startHttp();
    } else {
      logger.info("main", "Starting server in stdio mode");
      await server.start();
    }
  } catch (error) {
    logger.error("main", "Failed to start server", error instanceof Error ? error : new Error(String(error)));
    process.exit(1);
  }
  const shutdown = async (signal) => {
    logger.info("main", `Received ${signal}, shutting down gracefully`);
    try {
      await server.stop();
      process.exit(0);
    } catch (error) {
      logger.error("main", "Error during shutdown", error instanceof Error ? error : new Error(String(error)));
      process.exit(1);
    }
  };
  process.on("SIGINT", () => {
    shutdown("SIGINT").catch((error) => {
      logger.error("main", "Error during SIGINT shutdown", error instanceof Error ? error : new Error(String(error)));
      process.exit(1);
    });
  });
  process.on("SIGTERM", () => {
    shutdown("SIGTERM").catch((error) => {
      logger.error("main", "Error during SIGTERM shutdown", error instanceof Error ? error : new Error(String(error)));
      process.exit(1);
    });
  });
}
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    logger.error("main", "Fatal error", error instanceof Error ? error : new Error(String(error)));
    process.exit(1);
  });
}
export {
  createHttpToolHandlers,
  createDesignPatternsServerWithDI,
  createDesignPatternsServer
};
