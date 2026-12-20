<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/femmynuppu/femmynuppu/main/assets/copper.png">
  <img width="100%" alt="femmynuppu. Android kernels and Rust tools. A copper pulse lights up a processor." src="https://raw.githubusercontent.com/femmynuppu/femmynuppu/main/assets/copper.webp">
</picture>

## About me

I build Android kernels for Xiaomi phones. On the other end of the USB cable, I write desktop tools in Rust.

After a reboot, I look for my phone’s serial number in `adb devices`. Sometimes the list is empty even though the phone is still connected. If it’s in the bootloader, Fastboot can see it instead.

In AutoGKI, I check both lists so I can tell when the phone changes modes. I also keep the terminal in the same window as the controls. If an install fails, the last few lines usually tell me where to start looking.

<details>
<summary><strong>Bahasa Indonesia</strong></summary>

Aku bikin kernel Android untuk HP Xiaomi. Buat ngoprek HP dari komputer, aku bikin aplikasi desktop pakai Rust.

Begitu HP selesai reboot, biasanya aku langsung cek `adb devices`. Kadang nomor serinya nggak muncul, padahal kabel USB masih terpasang. Kalau HP masuk ke bootloader, justru Fastboot yang bisa mendeteksinya.

Makanya, AutoGKI mengecek ADB dan Fastboot secara terpisah. Aku juga sengaja menaruh terminal di jendela yang sama. Kalau instalasi gagal, aku bisa langsung baca beberapa baris terakhir buat mencari tahu penyebabnya.

**[AutoGKI Patcher](https://github.com/femmynuppu/autogki-patcher)** kupakai untuk memasang APK atau melakukan patch pada boot image. Aku bikin antarmukanya dengan Vue dan memakai Tauri untuk aplikasi desktopnya. Kalau mau lihat cara kerjanya, mulai dari [kode pemantau perangkat](https://github.com/femmynuppu/autogki-patcher/blob/main/src-tauri/src/device.rs), lalu ikuti alurnya dari [proses di Rust](https://github.com/femmynuppu/autogki-patcher/blob/main/src-tauri/src/subprocess.rs) ke [terminal di Vue](https://github.com/femmynuppu/autogki-patcher/blob/main/src/components/cards/TerminalCard.vue). [Lihat rilis](https://github.com/femmynuppu/autogki-patcher/releases/tag/autogkipatcher)

Di **[Android GKI Build](https://femmynuppu.github.io/android-gki-build/)**, aku pilih versi Android dan Linux, lalu GitHub Actions membuat ZIP AnyKernel3. Aku bisa membandingkan konfigurasi kernel, sumber dan hasil tes di laporan tiap build. [Kode proyek](https://github.com/femmynuppu/android-gki-build) ini melanjutkan pekerjaan dari [fork GKI sebelumnya](https://github.com/femmynuppu/GKI_KernelSU_SUSFS). Aku juga punya workflow terpisah untuk [Xiaomi 13T](https://github.com/femmynuppu/aristotle-kernel-build/blob/main/.github/workflows/build-aristotle.yml) (`aristotle`) dan [Xiaomi 12 Lite](https://github.com/femmynuppu/taoyao-kernel-build/blob/main/.github/workflows/build-taoyao.yml) (`taoyao`).

</details>

<a href="https://github.com/femmynuppu/autogki-patcher"><img width="100%" src="https://raw.githubusercontent.com/femmynuppu/femmynuppu/main/assets/patcher-study.svg" alt="AutoGKI Patcher. An exploded view of a phone shows the board under its display."></a>

I use **[AutoGKI Patcher](https://github.com/femmynuppu/autogki-patcher)** to patch boot images and install APKs. I built the interface in Vue and use Tauri to connect it to the Rust backend. [View the release](https://github.com/femmynuppu/autogki-patcher/releases/tag/autogkipatcher)

<details>
<summary>Follow a command through AutoGKI</summary>

The [device monitor](https://github.com/femmynuppu/autogki-patcher/blob/main/src-tauri/src/device.rs) checks ADB and Fastboot separately. The [Rust process runner](https://github.com/femmynuppu/autogki-patcher/blob/main/src-tauri/src/subprocess.rs) reads command output as it arrives and streams it to the [terminal in Vue](https://github.com/femmynuppu/autogki-patcher/blob/main/src/components/cards/TerminalCard.vue).

</details>

<a href="https://femmynuppu.github.io/android-gki-build/"><img width="100%" src="https://raw.githubusercontent.com/femmynuppu/femmynuppu/main/assets/gki-study.svg" alt="Android GKI builds. Three layers of a chip come together."></a>

In **[Android GKI Build](https://github.com/femmynuppu/android-gki-build)**, I can trace a kernel back to the source commits and configuration that produced it. I use GitHub Actions to build ARM64 kernels for Android 12 through 16. A second runner checks the files that people actually download. [Choose a kernel](https://femmynuppu.github.io/android-gki-build/#targets) · [See the build history](https://github.com/femmynuppu/android-gki-build/actions/workflows/manual-6.12.38.yml)

My device-specific workflows live in separate repositories: [Xiaomi 13T](https://github.com/femmynuppu/aristotle-kernel-build/blob/main/.github/workflows/build-aristotle.yml) (`aristotle`) and [Xiaomi 12 Lite](https://github.com/femmynuppu/taoyao-kernel-build/blob/main/.github/workflows/build-taoyao.yml) (`taoyao`).

### GitHub activity

<a href="https://femmynuppu-activity.enthusiasticounce32.chatgpt.site/"><img width="100%" src="https://femmynuppu-activity.enthusiasticounce32.chatgpt.site/activity.svg" alt="My GitHub contributions, anonymous private count and active days over the past year. Open the chart to refresh the numbers."></a>

[Open live activity](https://femmynuppu-activity.enthusiasticounce32.chatgpt.site/) · [View the counts](https://femmynuppu-activity.enthusiasticounce32.chatgpt.site/activity.json) · [Last saved chart](https://raw.githubusercontent.com/femmynuppu/femmynuppu/output/activity.svg)

GitHub may cache the image above. The live page checks my public calendar when you open it and once a minute while it’s visible.

<details>
<summary>Replay the contribution calendar</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/femmynuppu/femmynuppu/output/github-snake-dark.svg">
  <img width="100%" alt="A copper line traces the days I contributed on GitHub." src="https://raw.githubusercontent.com/femmynuppu/femmynuppu/output/github-snake.svg">
</picture>

</details>

[All projects](https://github.com/femmynuppu?tab=repositories&type=source) · [AutoGKI issues](https://github.com/femmynuppu/autogki-patcher/issues) · [How the chart works](https://github.com/femmynuppu/femmynuppu/blob/main/ACTIVITY.md)
