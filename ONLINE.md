# Fight a friend online

[Open Online Versus](https://davi-maciel.github.io/rift-riot/#online) · [Play locally](https://davi-maciel.github.io/rift-riot/) · [Watch Run It Back](https://davi-maciel.github.io/rift-riot/demos/#v19)

## Invite a friend

1. Choose **Online Versus**. When **Room open** appears, open **Player card** with △ or R to set a name. Both players can edit their own name before connecting. A keyboard, touch input or a gamepad works.
2. Choose your match rules and press **Copy invite link**. Send that link privately to a friend and leave the game open. **Share link** opens the device’s share sheet where supported. If the clipboard is blocked, copy the selected URL in the dialog.
3. Your friend opens the link and selects **Join fight**. Blue P1 is the host, red P2 is the guest. Look for **YOU** over your health bar.
4. Choose three different fighters, lead first. Pick an [assist type](docs/first-bell.md#assist-types) as you lock in each one. You can see your friend’s cursor and current assist choice while you pick. Both teams can use the same fighter. **Auto pick** fills the remaining slots with default assists.
5. In the [Fight Room](docs/rematch/room.webp), the host chooses the arena. Use **Controls & combos** before you ready up. Both players choose **Ready up** to start. Cancel your ready check before making changes. **Edit team** keeps the other player’s picks and returns both players to the grid.
6. Choose **Rematch** together, or **Back to room** to change teams or stage. Once a set ends, **New set** starts at 0–0. Finish another fight to update your [head-to-head record](docs/rematch/record.webp).

[![Invite screen with a reusable link, timer, starting meter and set length](docs/rematch/invite.webp)](https://davi-maciel.github.io/rift-riot/#online)

## Match rules

| Setting | Choices | Default |
| --- | --- | --- |
| Match time | 30, 45, 60, 90, 99, 120, 180 or 300 seconds, or Unlimited | 99 seconds |
| Starting meter | 0–5 bars per team | 1 bar |
| Set length | Free play or first to 1, 2, 3, 5 or 10 wins | Free play |

The host can adjust the rules before sharing the link. After team selection, the host can press **R** or **△** to edit them again. **Apply rules** resets the current set score and clears both ready checks if the rules changed. **Cancel** preserves the old rules, score and votes. Switching arenas clears the guest’s ready check. A draw adds a draw to the player card and leaves both win totals unchanged. Unlimited time still allows a knockout.

On Neon Ward, **O** or **R2** in the room changes the [broadcast style](https://davi-maciel.github.io/rift-riot/demos/ward.html) on your screen. Each player can set their own control style and haptics on the title screen.

## Controls and pause

Both players can use the [usual controls](README.md#start-playing) on their own device. Either keyboard layout works for either seat. Use your first connected controller, or turn a phone sideways to see the touch controls.

| Action | Keyboard | DualShock 4 |
| --- | --- | --- |
| Open Online Versus from the title | O | R2 |
| Open Player card before pairing | R | △ |
| Move and change match rules | W / S then A / D | D-pad up / down then left / right |
| Choose or confirm | Enter | × |
| Inspect moves on the roster or open the guide in the room | C | □ |
| Fill team on the roster | R | △ |
| Choose assist type | Arrows then Enter | D-pad then × |
| Change arena as host | A / D | D-pad left / right |
| Open match rules as host | R | △ |
| Undo a pick or go back | Esc | ○ |
| Ask for a pause | P, Esc or C | Options |
| Accept a request | P | Options |
| Decline a request | Esc | Share |
| Confirm Resume in the pause menu | Enter | × |
| Open a leave confirmation during play | Backspace | Share when no request is pending |

**Pause needs consent.** Tap the pause icon, or use the request button above. The fight continues until your friend accepts. Requests last 12 seconds. If both players request at once, the two requests count as agreement. The game stops on a frame that both browsers have confirmed.

[![Agreed pause with separate controls, moves, combos and button map entries](docs/rematch/pause.webp)](https://davi-maciel.github.io/rift-riot/demos/#v19)

You can each look up your own controls, special moves and combos, watch a move in a separate preview or open the button map. The guide opens on your active fighter. Selecting **Resume** signals that you are ready. You can take back your vote while you wait. Once both agree, a three-second countdown leads back into the same fight.

**Leaving is separate.** Choose **Leave room** in the pause menu or use the exit shortcut. On touch, **Leave** is also available in the request strip. The confirmation starts on **Stay**. Repeated presses of P or Options cannot eject you from the match. A leave confirmation during active play leaves the clock running. Switching tabs releases held controls.

## Your link and record

The address ending in `#online` opens your host seat. Share the complete URL from **Copy invite link**, including the `#join=` part. A downloaded HTML copy also generates a public HTTPS invite. Save that link for your next session. Reopening it from the same hosting browser reclaims P1.

- **Guest left.** The host keeps the room open. The guest can click the same link to come back. An unfinished set can keep its wins for the same returning guest while the host stays in the room. A disconnected fight itself starts over.
- **Host offline.** Have the host reopen Online Versus in the same browser profile. The guest can press **Rejoin room** in the existing tab. A host reload starts a fresh room with the same link and saved head-to-head totals.
- **Room full.** There are two seats. Another person cannot take an occupied seat. If another tab is already hosting, go back to it or close it first.
- **Retire an invite.** While waiting as host, use **Player card → Replace invite link**. Confirm **Replace link**. Everyone with the previous link will need the new one. This keeps your name and record.
- **Saved data.** The player card uses a random browser identifier. Changing a display name or swapping who hosts preserves results against the same opponent. Only completed, agreed fights count. [Five fights](docs/rematch/score.webp) can show 3–2 in both the current room and all-time totals. The next room starts a new score while the previous fights remain on your card.
- **Scope.** Names and results use local storage, and the host key uses IndexedDB. The hosted game, the downloaded file, another browser or a different device can have separate profiles. Clearing site data loses that profile. Private browsing can clear data after a session. If saving is blocked, the game indicates which data is temporary.

## Connection help

- **No response.** Keep both tabs active. Try a current standalone browser if a messaging app opened its own embedded browser. The game tries an alternate path automatically. Some networks block WebRTC.
- **Waiting for your rival.** The bottom display shows latency and the current score. A short interruption can recover. After 20 seconds without progress in live play, the game stops the fight without awarding a win. An agreed pause has no reading time limit.
- **Version mismatch or out of sync.** Reopen the game on both devices and update older standalone copies. Invitations from the previous, single-session room system need replacing once.

## Privacy and infrastructure

Share the link only with someone you trust. Anyone holding it can try to take the guest seat. A direct WebRTC connection can reveal your IP address to the other player. Online Versus needs no account, microphone or camera. This is friendly play without a ranked ladder or independent referee.

GitHub Pages serves static files. [Poki Netlib](https://github.com/poki/netlib) supplies signaling and a directory of active rooms. A [personal invite](src/door.js) contains a host identifier and a random secret in the URL fragment, which the browser omits from the page request. A new two-seat listing carries a public key, a signature over the session owner and the identifier used for lookup. A guest verifies the listing before joining. The service receives a password derived for that session. Names, records and the reusable secret stay out of the directory. The host’s signing key remains in the browser.

The browsers exchange game inputs through WebRTC data channels. When a direct route fails they can use a relay with temporary credentials, including [TURN over TLS](https://developers.cloudflare.com/realtime/turn/) on port 443 where available. Online play depends on those services. The title screen, a guest invite preview and offline modes open no room connection.

The two players exchange display names and random player identifiers after connecting. The game keeps input history in memory for rollback and saves the result locally. Only the separate test recorder writes a replay.

## Synchronization

- [Room setup](src/rooms.js) validates the invite, roles and protocol version. [The match handshake](src/online.js) checks the arena, team order, assist selections, match options and the revision of the rules before exchanging a shared seed and starting.
- During a network wait, the game keeps up to four changes from the first controller, including releases. This preserves short taps and the order of a quarter circle. [Input checks](tests/online-pad.test.cjs) cover pacing, a full prediction window, unplugging and a spare pad pressing Options.
- [Rollback](src/rollback.js) runs two copies of the fight at 60 ticks per second. The visible copy predicts missing input for at most 12 ticks. The confirmed copy consumes known input pairs and owns sound cues and scoring. If a prediction was wrong, the visible copy resumes from confirmed state and replays the outstanding inputs.
- The host picks one to four frames of input delay from the connection measurement. Datagrams carry overlapping input samples and the latest acknowledgement. The reliable channel carries room changes, match starts, results and checksums every 120 ticks. Both browsers must agree on the final simulation before the score changes.
- An [agreed pause](src/intermission.js) exchanges both current ticks, chooses the later one and reliably supplies any outstanding inputs. Each game checks the confirmed frame against its peer before opening the menus. A separate vote and acknowledgement make it possible to cancel a resume request without releasing the other player’s clock.

## Verification

In Run It Back, two isolated Chrome profiles completed eight fights on eight stages, followed by a ninth start. The first pause settled at tick 281. Independent replay of all 32,921 ticks reproduced all eight final checksums. The [first five games](demos/v19-inputs.json) in the [movie](demos/index.html#v19) finished 3–2 and the full set finished 3–5. Leaving during the ninth fight kept those same eight entries. The [replay test](tests/runback.test.cjs) checks all five edited matches in full. The menu walkthrough is recreated offline.

A Chrome host and WebKit touch guest played through a relay with inputs delayed, reordered and dropped. Both paused at tick 260 and finished a 30-second timed game at tick 3,046. The host and guest checked different guide pages and a move preview, resumed together, started a new set and rejoined with the same URL. The same test checked a replaced link, a host reload, a rename and reversed seats. In separate rapid disconnect checks, WebKit sometimes logged a WebSocket warning after the client had requested closure. The checker counts this separately and fails on connection errors during play.

In First Bell, the Chrome host and WebKit touch guest used a live relay from two isolated sessions on the same Mac. Both players selected Nyx together and previewed different assist types. Canceling one choice kept the other player’s preview open. Changing teams cleared readiness as expected. The match ended at tick 4,306, confirmed on both peers with the same score and checksum. Both kept their chosen moves in a rematch. The [online test](tools/onlinecheck.cjs) also checks that a deliberate exit returns the other player to the lobby.

`npm test` uses no network. It covers stale invites, shared cursors, lineup validation, ready and cancel races, incompatible versions, bad packets, lost and reordered input, outages, correction limits and recorded results. Room protocol 3 requires the updated game on both ends. The historical v15 replays use their own rules.

`npm run onlinecheck` uses the real online service with separate browser contexts. After `npm install`, use Playwright Chromium or set `CHROME_BIN` to an installed Chrome. The test captures the copy payload in memory to leave your clipboard untouched. It uses keyboard and simulated gamepad or touch actions, then drives each player with an independent CPU input stream to finish the round. There is no CPU substitute in a live online room.

| Command | Coverage |
| --- | --- |
| `npm run onlinecheck -- --profile --rules --pause --full --padhost --webkit --touch --relay --lag` | Names, PS4 name entry, 30-second rules, mutual pause, guides, resume, safe exits, saved results, link replacement and a host swap |
| `npm run onlinecheck -- --untimed --pause` | An unlimited clock through knockout and rematch |
| `npm run doorcheck -- --webkit-host` | Personal link recovery, proof verification, offline host, full room and link replacement |
| `npm run fightroomcheck -- --portable` | All eight room previews, controller and phone layouts in the standalone build |
| `npm run onlinecheck -- --public --full` | Both browsers use the public site, plus a rejected third seat and an offline host |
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
- `npm run build` regenerates the portable game. `npm run site` writes the browser build to `build/site`. Add `-- --demo` to include the separate watch page and movies v15 through v19. Loading the game never downloads the films.
- To update the public deployment, copy the contents of that output directory, including `.nojekyll`, into a separate checkout of the `gh-pages` branch. Review and push the generated changes there. Keep source, tools and recording history on `main`. The URL in [rooms.js](src/rooms.js) must match the public deployment. Bump the room protocol version when releases can no longer simulate the same match.
