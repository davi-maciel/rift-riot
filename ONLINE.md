# Fight a friend online

[Create a private room](https://davi-maciel.github.io/rift-riot/#online) · [Play locally in your browser](https://davi-maciel.github.io/rift-riot/) · [Watch a shared draft and online knockout](https://davi-maciel.github.io/rift-riot/demos/#v16)

## Invite a friend

1. **Host** — Open the room link above or select **Online versus** on the title screen. Wait for **Room open**.
2. Click **Copy invite link** and send the copied URL privately. Use **Share link** on devices with a share sheet. If the browser blocks copying, the game selects the URL so you can copy it by hand. Leave this tab open.
3. **Guest** — Open the link in a browser and press **Join fight**. This action takes the second seat. You can look at the invite before joining.
4. Both players can browse and pick at the same time. Choose a fighter, then move to the [assist type](docs/first-bell.md#assist-types) you want and confirm. Your opponent can see your preview and keep picking. Each team needs three different fighters, lead first. Both teams can use the same fighter. **Auto pick** fills your remaining slots with default assists.
5. The host chooses the arena. Each player presses **Ready up**. Changing the arena clears the guest’s confirmation.
6. Select **Rematch** on both screens to run it back. Either player can choose **Back to room** to edit their lineup or change the stage while keeping the score.

[![The two players choosing different assist types for Nyx on the shared roster](docs/first-bell/online.webp)](https://davi-maciel.github.io/rift-riot/#online)

Both devices keep blue P1 on the left and red P2 on the right. A shared card shows both cursors. You can inspect moves or undo without interrupting the other player. Once both teams fill, **Edit team** returns both players to the grid, keeping the other lineup intact. Both players confirm again after changes.

On Neon Ward, **O** or **R2** in the room changes the [broadcast style](https://davi-maciel.github.io/rift-riot/demos/ward.html) on your screen. It leaves the other player’s setting and the game simulation alone. Each player can also set their own control style and haptics on the title screen.

The host is P1 and the guest is P2. Look for **YOU** over your health bar. Both players can use the [usual controls](README.md#start-playing) on their own device. Each keyboard can use either WASD with letters or the arrows with number keys. A connected controller works for either seat. On a phone, turn it sideways for more space.

| Action | Keyboard | DualShock 4 |
| --- | --- | --- |
| Open Online versus from the title | O | R2 |
| Choose or confirm | Enter | × |
| Inspect a fighter’s moves while picking | C | □ |
| Fill team | R | △ |
| Change arena as host | A / D | D-pad left / right |
| Choose assist type during each pick | Arrows then Enter | D-pad then ✕ |
| View controls in the room | C | □ |
| Undo a pick or go back | Esc | ○ |
| Leave during a fight | Esc twice | Options twice |

On touch, tap the pause control twice to leave a match. The second press must be within three seconds. An online match keeps running while you decide. Losing focus releases held controls. In the room, cancel **Ready** before editing or backing out.

## Link and connection help

- **The other person also sees “Invite a friend.”** The address ending in `#online` creates a new room. Send the complete URL from **Copy invite link**, including the `#join=` portion. A room created in the downloaded HTML also produces a public HTTPS link.
- **Invite expired, room full or rival left.** Each link is for one live session. Closing or refreshing the host tab ends it. A new session needs a fresh invite. A newcomer cannot take a seat in an active game.
- **No response.** Keep both tabs active. Try a current standalone browser if a messaging app opened its own embedded browser. The game tries an alternate path automatically. Some networks block WebRTC. Try another connection if possible.
- **Waiting for your rival.** The bottom display shows latency in milliseconds and the current score. Short interruptions can recover. After 20 seconds without new fight inputs, the game stops the match without awarding a win.
- **Version mismatch or out of sync.** Reopen the hosted game on both devices and use a new invite. Update older standalone copies before playing online.

## Privacy and infrastructure

Share a link only with someone you trust. Anyone holding it can try to claim the guest seat. Direct WebRTC connections can reveal IP addresses to the other player. The game requests no camera, microphone, chat account or sign-in.

GitHub Pages serves the game files. The room code and random 128-bit password travel in the URL fragment, which the browser omits from the page request. [Poki Netlib](https://github.com/poki/netlib) receives the room credentials to create and join a private two-seat lobby. The game uses WebRTC data channels for the match. When direct communication fails, the browsers can use a relay with temporary credentials, including [TURN over TLS](https://developers.cloudflare.com/realtime/turn/) on port 443 when available. Online play depends on those services. Opening the title screen, viewing a guest invite or playing offline does not open the room connection.

The room score lasts until the session ends. The game keeps the current bout’s inputs in memory for rollback. Only the separate, opt-in test recorder writes a replay. This mode is for friendly games with trusted opponents. There is no independent match referee or ranked ladder.

## Synchronization

- [Room setup](src/rooms.js) validates the invite, roles and protocol version. [The match handshake](src/online.js) checks the arena, team order and assist selections before exchanging a shared seed and starting.
- During a network wait, the game keeps up to four changes from the first controller, including releases. This preserves short taps and the order of a quarter circle. [Input checks](tests/online-pad.test.cjs) cover pacing, a full prediction window, unplugging and a spare pad pressing Options.
- [Rollback](src/rollback.js) runs two copies of the fight at 60 ticks per second. The visible copy predicts missing input for at most 12 ticks. The confirmed copy consumes known input pairs and owns sound cues and scoring. If a prediction was wrong, the visible copy resumes from confirmed state and replays the outstanding inputs.
- The host picks one to four frames of input delay from the connection measurement. Datagrams carry overlapping input samples and the latest acknowledgement. The reliable channel carries room changes, match starts, results and checksums every 120 ticks. Both browsers must agree on the final simulation before the score changes.

## Verification

In First Bell, the Chrome host and WebKit touch guest used a live relay from two isolated sessions on the same Mac. Both players selected Nyx together and previewed different assist types. Canceling one choice kept the other player’s preview open. Changing teams cleared readiness as expected. The match ended at tick 4,306, confirmed on both peers with the same score and checksum. Both kept their chosen moves in a rematch. The [online test](tools/onlinecheck.cjs) also checks that a deliberate exit returns the other player to the lobby.

`npm test` uses no network. It covers stale invites, shared cursors, lineup validation, ready and cancel races, incompatible versions, bad packets, lost and reordered input, outages, correction limits and recorded results. Room protocol 2 requires the updated game on both ends. The historical v15 replays use their own rules.

`npm run onlinecheck` uses the real online service with separate browser contexts. After `npm install`, use Playwright Chromium or set `CHROME_BIN` to an installed Chrome. The test captures the copy payload in memory to leave your clipboard untouched. It uses keyboard and simulated gamepad or touch actions, then drives each player with an independent CPU input stream to finish the round. There is no CPU substitute in a live online room.

| Command | Coverage |
| --- | --- |
| `npm run onlinecheck -- --public --full` | Both browsers use the public site, plus a rejected third seat and an expired invitation |
| `npm run onlinecheck -- --portable --public --tls --retry --lag --full` | The single HTML file invites a hosted guest, forces the TLS relay on both clients, interrupts setup once and impairs the input stream |
| `npm run onlinecheck -- --public --webkit --touch --relay` | Chrome host, WebKit touch guest and forced relay |
| `npm run onlinecheck -- --site --firefox --relay` | Chrome host and Firefox guest on the static build |
| `npm run onlinecheck -- --full --tls --touch --lag --retry --reconnect` | Drop the first connection attempt, recover, interrupt signaling during gameplay and renegotiate the data path |
| `npm run onlinecheck -- --public --series --relay` | A full set, reselecting teams and playing all eight arenas before a rematch |

Run `npx playwright install webkit firefox` for the optional browser engines. Set `SHOTS` to a fresh directory for each series. The checker refuses to overwrite existing match logs. The release checks used independent browser sessions on one Mac, including connections through actual external relays. Physical controllers, two separate residential networks and individual mobile devices need separate field testing.

Five development matches finished, rematched and exited with matching final states. The direct Chrome match ran for 5,013 ticks. Two Chrome tests using a TLS relay, packet loss, delay and reconnection ran for 4,682 and 3,593 ticks. Chrome and WebKit played 4,966 ticks on a relay. After the change to armor recovery, the [new Chrome and WebKit touch match](demos/v16-inputs.json) ran for 3,716 ticks and ended in a 0–1 win for WebKit. All used separate sessions on one Mac. The Firefox test browser failed to launch on this machine, so this release has no Firefox result.

[Showtime](demos/index.html#v16) opens with a guided reconstruction of the shared draft. The last 505 ticks of the recorded match follow it at game speed. The [release check](tests/showtime.test.cjs) replays every input and compares the final result to the state both browsers confirmed. The tape contains gameplay, score and latency samples. It omits invite links and connection identifiers.

The v16 site build then played an eight-match set in one room with `npm run onlinecheck -- --site --series --relay`. Two Chrome sessions used a live relay, changed teams after each fight and finished 5–3. Both browsers agreed on every result. Replaying all 30,754 ticks independently in Node reproduced each checksum. A ninth match started successfully and the host left deliberately to check the guest’s disconnect screen.

## Build and publish

- `npm run netlib` reproduces the checked-in browser library from `@poki/netlib@0.0.21`. The [build script](tools/netlib.cjs) preserves the licenses, uses `pagehide` for cleanup and normalizes explicit UDP relay URLs for WebKit.
- `npm run build` regenerates the portable game. `npm run site` writes the browser build to `build/site`. Add `-- --demo` to include the separate watch page and the v17, v16 and v15 movies. Loading the game never downloads the films.
- To update the public deployment, copy the contents of that output directory, including `.nojekyll`, into a separate checkout of the `gh-pages` branch. Review and push the generated changes there. Keep source, tools and recording history on `main`. The URL in [rooms.js](src/rooms.js) must match the public deployment. Bump the room protocol version when releases can no longer simulate the same match.
