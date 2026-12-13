# Cursor Rush

![Cursor Rush in play with the mode controls and timer beside the field](.github/cover.png)

<p align="center">
  Guide the black dot through a field of moving gray balls. How long can you last?
</p>

<p align="center">
  <strong><a href="https://huntmilman-glitch.github.io/MouseRush/">Play online</a></strong>
  &nbsp; · &nbsp; <a href="https://github.com/huntmilman-glitch/MouseRush/raw/refs/heads/main/index.html">Download for offline play</a>
  &nbsp; · &nbsp; <a href="#how-to-play">How to play</a>
  &nbsp; · &nbsp; <a href="index.html">View source</a>
</p>

## How to play

For offline play, save `index.html` and open it in your browser.

Choose a speed under **Speed** and an obstacle count under **Balls**, then start anywhere on the field. The walls are safe. Touch a gray ball and the run ends.

| Device | Start and steer |
| :--- | :--- |
| Mouse | Click once, then move the pointer. You can release the button. |
| Touchscreen or stylus | Press and slide like a trackpad. Keep contact until the run ends. |

Six speeds and five ball counts give you **30 modes**. Each has its own personal best, saved in your browser. Switching tabs or leaving the window interrupts your run.

<details>
<summary><strong>Development and hosting</strong></summary>

The GitHub repository is named `MouseRush` to preserve the original Pages URL.

**How the code is organized**

Everything lives in [index.html](index.html). HTML defines the controls and CSS arranges them around the playfield. In the script, the engine moves the balls and checks for collisions. The renderer draws each frame on the canvas. The UI shows the timer and stores personal bests in the browser. The input handlers pass mouse, touch and stylus movements to the engine.

After editing the inline script or styles, update their SHA-256 hashes in the Content Security Policy. The browser checks the exact contents between each pair of tags, including whitespace.

To host a copy on GitHub Pages, open **Settings → Pages**, select **Deploy from a branch**, choose **main** and **/(root)**, then save.

</details>

## Credits

Inspired by [Mouse Dash](https://mousedash.net/). The icons were drawn for Cursor Rush using simple geometric shapes. The screenshot shows the game in Chromium.

## License

[MIT License](LICENSE) © 2026 HuntMilman
