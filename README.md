<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/femmynuppu/femmynuppu/main/assets/eclipse.jpg">
  <img width="100%" alt="femmynuppu · Android, kernels and Rust. A copper eclipse lights up a mobile processor." src="https://raw.githubusercontent.com/femmynuppu/femmynuppu/main/assets/eclipse.webp">
</picture>

My favorite part of a kernel build is seeing the phone show up in `adb devices` again.

I work on both ends of the USB cable. I write **Rust** tools for the desktop and build **Android kernels** for Xiaomi phones.

### From desktop to device

<p align="center">
  <a href="https://github.com/femmynuppu/autogki-patcher"><img width="49%" src="https://raw.githubusercontent.com/femmynuppu/femmynuppu/main/assets/autogki.svg" alt="Explore AutoGKI Patcher, a Rust and Tauri desktop app"></a>
  <a href="https://github.com/femmynuppu/GKI_KernelSU_SUSFS"><img width="49%" src="https://raw.githubusercontent.com/femmynuppu/femmynuppu/main/assets/kernel.svg" alt="Explore my fork of the Android GKI kernel build workflows"></a>
</p>

**[AutoGKI Patcher](https://github.com/femmynuppu/autogki-patcher)** brings boot image patching, APK installation and a live terminal into one desktop app. I wanted to see the commands behind each button. [View the release ↗](https://github.com/femmynuppu/autogki-patcher/releases/tag/autogkipatcher)

**[Android kernel builds](https://github.com/femmynuppu/GKI_KernelSU_SUSFS)** include my fork of [ReSukiSU-GKI](https://github.com/ReSukiSU-GKI/GKI_KernelSU_SUSFS) and two device workflows for the [Xiaomi 13T](https://github.com/femmynuppu/aristotle-kernel-build/blob/main/.github/workflows/build-aristotle.yml) and [Xiaomi 12 Lite](https://github.com/femmynuppu/taoyao-kernel-build/blob/main/.github/workflows/build-taoyao.yml).

<details>
<summary><strong>Inside AutoGKI</strong> · How does the app know when a phone reconnects?</summary>

The [Rust device monitor](https://github.com/femmynuppu/autogki-patcher/blob/main/src-tauri/src/device.rs) checks ADB and Fastboot separately. A phone can disappear from one list and appear in the other when it reboots into the bootloader.

The [process runner](https://github.com/femmynuppu/autogki-patcher/blob/main/src-tauri/src/subprocess.rs) reads command output, and the [Vue terminal](https://github.com/femmynuppu/autogki-patcher/blob/main/src/components/cards/TerminalCard.vue) puts it next to the controls. When a step fails, that output is the first place I look.

</details>

### A year of building

<img width="100%" src="https://raw.githubusercontent.com/femmynuppu/femmynuppu/output/activity.svg" alt="Cumulative GitHub contributions over the last year, including anonymized private contributions and the number of days with activity">

<details>
<summary>Replay the contribution calendar</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/femmynuppu/femmynuppu/output/github-snake-dark.svg">
  <img width="100%" alt="A copper snake follows the days I contributed on GitHub" src="https://raw.githubusercontent.com/femmynuppu/femmynuppu/output/github-snake.svg">
</picture>

</details>

<p align="center">
  <a href="https://github.com/femmynuppu?tab=repositories&amp;type=source">Browse my projects</a> &nbsp; · &nbsp; <a href="https://github.com/femmynuppu/autogki-patcher/issues">Report an AutoGKI issue</a> &nbsp; · &nbsp; <a href="https://github.com/femmynuppu/femmynuppu/blob/main/scripts/activity.py">How the chart works</a>
</p>
