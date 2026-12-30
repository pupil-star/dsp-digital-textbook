/*
 * 视频位置配置
 * ----------------
 * 后续只需把 mp4/webm 文件放到 assets/videos/，再在下方为对应小节添加一条记录，
 * 页面就会自动把视频插入该小节。
 *
 * 示例：
 * window.DSP_VIDEO_MAP = {
 *   "ch2-1": [
 *     {
 *       src: "assets/videos/sampling-demo.mp4",
 *       title: "模拟信号取样演示",
 *       targetMediaId: "rId27"
 *     }
 *   ]
 * };
 *
 * 可用字段：
 * - src：视频文件路径（必填）
 * - title：视频标题（可选）
 * - poster：封面图片路径（可选）
 * - targetMediaId：插到某张教材图片或公式所在的段落之后；省略时放在本节末尾
 * - placement：可选 before（插到目标之前）或 after（默认，插到目标之后）
 */
window.DSP_VIDEO_MAP = window.DSP_VIDEO_MAP || {};
// 视频按需从全球 CDN 加载（固定到已优化资源版本）；失败时自动回退 GitHub Pages。
window.DSP_VIDEO_CDN_BASE = "https://cdn.jsdelivr.net/gh/pupil-star/dsp-digital-textbook@10b1f9af1c6120ff2f902568e843d8394b1a9e3f/";
window.DSP_VIDEO_MAP["ch2-1"] = [
  {
    src: "assets/videos/2.1.1 模数转换器的基本构成.mp4",
    poster: "assets/videos/posters/poster-01.webp",
    title: "模数转换器的基本构成",
    targetHeading: "2.1.1 模拟信号的取样",
    placement: "before"
  }
];
window.DSP_VIDEO_MAP["ch2-2"] = [
  {
    src: "assets/videos/2.2.1 常见离散信号.mp4",
    poster: "assets/videos/posters/poster-02.webp",
    title: "常见的离散信号",
    targetHeading: "2.2.3 序列的运算",
    placement: "before"
  },
  {
    src: "assets/videos/2.2.2 卷积定理.mp4",
    poster: "assets/videos/posters/poster-03.webp",
    title: "卷积定理",
    targetHeading: "【例2.5】求序列",
    placement: "before"
  }
];

window.DSP_VIDEO_MAP["ch3-1"] = [
  {
    src: "assets/videos/3.1.1 Z变换定义.mp4",
    poster: "assets/videos/posters/poster-04.webp",
    title: "Z变换定义",
    targetHeading: "【例3.1】",
    placement: "before"
  },
  {
    src: "assets/videos/3.1.2 Z变换的性质.mp4",
    poster: "assets/videos/posters/poster-05.webp",
    title: "Z变换的性质",
    targetHeading: "【例3.5】",
    placement: "before"
  },
]

window.DSP_VIDEO_MAP["ch3-2"] = [
  {
    src: "assets/videos/3.2 逆Z变换的三种方法.mp4",
    poster: "assets/videos/posters/poster-06.webp",
    title: "逆Z变换的三种方法",
    targetHeading: "",
    placement: "before"
  },
]

window.DSP_VIDEO_MAP["ch3-4"] = [
  {
    src: "assets/videos/3.4 离散系统网络结构.mp4",
    poster: "assets/videos/posters/poster-07.webp",
    title: "离散系统网络结构",
    targetHeading: "",
    placement: "before"
  },
]

window.DSP_VIDEO_MAP["ch4-2"] = [
  {
    src: "assets/videos/4.2.2 时移与频移.mp4",
    poster: "assets/videos/posters/poster-08.webp",
    title: "时移与频移",
    targetHeading: "（3）周期卷积",
    placement: "before"
  },
  {
    src: "assets/videos/4.2.3 周期卷积.mp4",
    poster: "assets/videos/posters/poster-09.webp",
    title: "周期卷积",
    targetHeading: "【例4.2】",
    placement: "before"
  },
]

window.DSP_VIDEO_MAP["ch4-4"] = [
  {
    src: "assets/videos/4.4.1 离散系统傅里叶变换的定义.mp4",
    poster: "assets/videos/posters/poster-10.webp",
    title: "离散系统傅里叶变换的定义",
    targetHeading: "【例4.5】",
    placement: "before"
  },
  {
    src: "assets/videos/4.4.2 循环移位与循环卷积.mp4",
    poster: "assets/videos/posters/poster-11.webp",
    title: "循环移位与循环卷积",
    targetHeading: "【例4.7】",
    placement: "before"
  },
  
  {
    src: "assets/videos/4.4.3 离散傅里叶变换其它性质.mp4",
    poster: "assets/videos/posters/poster-12.webp",
    title: "离散傅里叶变换其它性质",
    targetHeading: "",
    placement: "before"
  },
]

window.DSP_VIDEO_MAP["ch4-5"] = [
  {
    src: "assets/videos/4.5 频域采样.mp4",
    poster: "assets/videos/posters/poster-13.webp",
    title: "频域采样",
    targetHeading: "【例4.8】",
    placement: "before"
  },
]

window.DSP_VIDEO_MAP["ch5-1"] = [
  {
    src: "assets/videos/5.1 DFTvsFFT .mp4",
    poster: "assets/videos/posters/poster-14.webp",
    title: "DFT vs FFT",
    targetHeading: "【例5.1】",
    placement: "before"
  },
]

window.DSP_VIDEO_MAP["ch5-2"] = [
  {
    src: "assets/videos/5.2 蝶形运算.mp4",
    poster: "assets/videos/posters/poster-15.webp",
    title: "蝶形运算",
    targetHeading: "5.2.2 基2-DIT和基8-FFT",
    placement: "before"
  },
]
window.DSP_VIDEO_MAP["ch5-6"] = [
  {
    src: "assets/videos/5.3 OFDM正交系统.mp4",
    poster: "assets/videos/posters/poster-16.webp",
    title: "OFDM正交系统",
    targetHeading: "5.6.4 构建正交系统-OFDM",
    placement: "before"
  },
]
window.DSP_VIDEO_MAP["ch5-5"] = [
  {
    src: "assets/videos/5.4 分裂基FFT算法.mp4",
    poster: "assets/videos/posters/poster-17.webp",
    title: "分裂基FFT算法",
    targetHeading: "【 】",
    placement: "before"
  },
]

/* 第六章：FIR 数字滤波器的设计 */
window.DSP_VIDEO_MAP["ch6-1"] = [
  {
    src: "assets/videos/6..1和6.2FIR基本概念与线性相位特性.mp4",
    poster: "assets/videos/posters/poster-18.webp",
    title: "6.1～6.2 FIR 基本概念与线性相位特性",
    targetHeading: "6.1.1 数字滤波器的分类",
    placement: "before"
  },
]

window.DSP_VIDEO_MAP["ch6-2"] = [
  {
    src: "assets/videos/6..1和6.2FIR基本概念与线性相位特性.mp4",
    poster: "assets/videos/posters/poster-18.webp",
    title: "6.1～6.2 FIR 基本概念与线性相位特性",
    targetHeading: "6.2.1 线性相位的条件",
    placement: "before"
  },
]

window.DSP_VIDEO_MAP["ch6-3"] = [
  {
    src: "assets/videos/6.3.1窗函数法教学视频.mp4",
    poster: "assets/videos/posters/poster-19.webp",
    title: "6.3 窗函数法设计 FIR 滤波器",
    targetHeading: "6.3.1 窗函数设计FIR滤波器的原理",
    placement: "before"
  },
]

window.DSP_VIDEO_MAP["ch6-4"] = [
  {
    src: "assets/videos/6.4频率采样法设计FIR滤波器.mp4",
    poster: "assets/videos/posters/poster-20.webp",
    title: "6.4 频率采样法设计 FIR 滤波器",
    targetHeading: "6.4.1 设计的基本思想",
    placement: "before"
  },
]

window.DSP_VIDEO_MAP["ch6-5"] = [
  {
    src: "assets/videos/6.5最优FIR滤波器设计.mp4",
    poster: "assets/videos/posters/poster-21.webp",
    title: "6.5 最优 FIR 滤波器设计",
    targetHeading: "6.5.1 设计的基本原理",
    placement: "before"
  },
]
