# Fight a friend online

[Create a private room](https://davi-maciel.github.io/rift-riot/#online) · [Play locally in your browser](https://davi-maciel.github.io/rift-riot/) · [Watch the v15 demo](https://davi-maciel.github.io/rift-riot/demos/#v15)

## Invite a friend

1. **Host** — Open the room link above or select **Online versus** on the title screen. Wait for **Room open**.
2. Click **Copy invite link** and send the copied URL privately. Use **Share link** on devices with a share sheet. If the browser blocks copying, the game selects the URL so you can copy it by hand. Leave this tab open.
3. **Guest** — Open the link in a browser and press **Join fight**. This action takes the second seat. You can look at the invite before joining.
4. Both players choose three different fighters, lead first. **Auto pick** fills any remaining slots. Both players can pick the same fighter. Under **Assist moves**, choose a support attack for each member of your team.
5. The host chooses the arena. Each player presses **Ready up**. Changing the arena clears the guest’s confirmation.
6. Select **Rematch** on both screens to run it back. Either player can choose **Back to room** to edit their lineup or change the stage while keeping the score.

[![The fight room on Hadal Lift with both teams and the guest ready](docs/online-room.webp)](https://davi-maciel.github.io/rift-riot/#online)

The host is P1 and the guest is P2. Look for **YOU** over your health bar. Both players can use the [usual controls](README.md#start-playing) on their own device. Each keyboard can use either WASD with letters or the arrows with number keys. A connected controller works for either seat. On a phone, turn it sideways for more space.

| Action | Keyboard | DualShock 4 |
| --- | --- | --- |
| Open Online versus from the title | O | R2 |
| Choose or confirm | Enter | × |
| Fill team | R | △ |
| Change arena as host | A / D | D-pad left / right |
| Edit assists in the room | Z | △ |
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
- [Rollback](src/rollback.js) runs two copies of the fight at 60 ticks per second. The visible copy predicts missing input for at most 12 ticks. The confirmed copy consumes known input pairs and owns sound cues and scoring. If a prediction was wrong, the visible copy resumes from confirmed state and replays the outstanding inputs.
- The host picks one to four frames of input delay from the connection measurement. Datagrams carry overlapping input samples and the latest acknowledgement. The reliable channel carries room changes, match starts, results and checksums every 120 ticks. Both browsers must agree on the final simulation before the score changes.

## Verification

`npm test` uses no network. It covers stale invites, lineup validation, ready and cancel races, incompatible versions, bad packets, lost and reordered input, outages, correction limits and all eight recorded results.

`npm run onlinecheck` uses the real online service with separate browser contexts. After `npm install`, use Playwright Chromium or set `CHROME_BIN` to an installed Chrome. The test captures the copy payload in memory to leave your clipboard untouched. It uses keyboard and simulated gamepad or touch actions, then drives each player with an independent CPU input stream to finish the round. There is no CPU substitute in a live online room.

| Command | Coverage |
| --- | --- |
| `npm run onlinecheck -- --public --full` | Both browsers use the public site, plus a rejected third seat and an expired invitation |
| `npm run onlinecheck -- --portable --public --tls --retry --lag --full` | The single HTML file invites a hosted guest, forces the TLS relay on both clients, interrupts setup once and impairs the input stream |
| `npm run onlinecheck -- --public --webkit --touch --relay` | Chrome host, WebKit touch guest and forced relay |
| `npm run onlinecheck -- --site --firefox --relay` | Chrome host and Firefox guest on the static build |
| `npm run onlinecheck -- --public --series --relay` | A full set, reselecting teams and playing all eight arenas before a rematch |

Run `npx playwright install webkit firefox` for the optional browser engines. Set `SHOTS` to a fresh directory for each series. The checker refuses to overwrite existing match logs. The release checks used independent browser sessions on one Mac, including connections through actual external relays. Physical controllers, two separate residential networks and individual mobile devices need separate field testing.

## Build and publish

- `npm run netlib` reproduces the checked-in browser library from `@poki/netlib@0.0.21`. The [build script](tools/netlib.cjs) preserves the licenses, uses `pagehide` for cleanup and normalizes explicit UDP relay URLs for WebKit.
- `npm run build` regenerates the portable game. `npm run site` writes the browser build to `build/site`. Add `-- --demo` to include the separate v15 watch page and movie. Loading the game never downloads the film.
- To update the public deployment, copy the contents of that output directory, including `.nojekyll`, into a separate checkout of the `gh-pages` branch. Review and push the generated changes there. Keep source, tools and recording history on `main`. The URL in [rooms.js](src/rooms.js) must match the public deployment. Bump the room protocol version when releases can no longer simulate the same match.
