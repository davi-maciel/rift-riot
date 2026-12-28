# Can repeated PS4 Cross win a match?

Repeated Cross (×, light kick) beat Master in **859 of 1,152** matches in [v15](https://github.com/davi-maciel/rift-riot/commit/74036193a876acff0707515e220ec48d61dcbf8d). The same script won **zero** in the current build. Keeping the old CPU while changing only the combat rules cut those wins to 310.

| Master matchup | Script wins as P1 | As P2 | Overall | First KO by script | Longest combo |
| --- | ---: | ---: | ---: | ---: | ---: |
| v15 rules and CPU | 429 | 430 | 74.6% | 745 | 48 hits |
| Current rules, v15 CPU | 155 | 155 | 26.9% | 159 | 5 hits |
| Current rules and CPU | 0 | 0 | 0% | 2 | 4 hits |

Each row replays the same 576 seeds from both sides. All eight leads get eight team draws apiece, each tested at nine tap periods (2, 4, 6, 8, 10, 12, 15, 18 and 22 ticks at 60 Hz). Cross stays down for half the period rounded up, then releases. Taps continue through hit stop, knockdowns and substitutions. No draws or timeouts occurred. `longestString` counts a continuous combo. `unanswered` can span several chances to block.

## What if the player taps unevenly?

Varying the press duration and the rest between taps gave the script **462 wins in 768** additional v15 matches. It won none in v16, and never took the first knockout. Each test used a separate seeded random stream for the thumb rhythm. That keeps both players' inputs independent and gives both game versions the same sequence of button presses.

| Cross rhythm | v15 wins | v16 wins | Longest combo in v15 | Longest combo in v16 |
| --- | ---: | ---: | ---: | ---: |
| Fast, 3–7 ticks between presses | 243 / 256 | 0 / 256 | 46 | 5 |
| Loose, 6–16 ticks | 197 / 256 | 0 / 256 | 19 | 4 |
| Five taps at 4–7 ticks, then an extra 9–23 ticks of rest | 22 / 256 | 0 / 256 | 10 | 4 |

## Where defense opens up

A second kick on contact still chains into a medium. For most fighters, light and medium kicks now inflict 16 ticks of hitstun each, down from 19 and 20 respectively. That leaves time to guard before a fresh string. [Capcom’s primer on frame advantage](https://game.capcom.com/cfn/sfv/column/131611?lang=en) explains the timing. The numbers come from [Rift Riot’s move data](../src/data.js).

At the wall, blocking a normal pushes the attacker away. A player can push block once per guard, with knockback limited to nearby opponents. Repeat launchers and attempts to lift a falling opponent again trigger a protected flip. Repeated air jabs lose lift. Five of the six [two-player tests](../tests/loops.test.cjs) caught loops in v15. All six pass now. In both versions, every fighter can still chain two kicks into a launch, chase and spike against a defender holding back after first contact.

Armor stops protecting Brass and Rook on the first recovery frame. At close range, Kairo can block Brass’s heavy punch and jab before Brass recovers. In the [armor tests](../tests/armor.test.cjs), Steel Hammer and Snowblind absorb Solar Flare on their last active frame. The same shot interrupts either move one frame later.

The [CPU](../src/bot.js) used to resume a previous movement choice after stun, sometimes walking into the next kick. It now tracks recent visible attacks, with recognition delays of 16, 13, 10 and 7 simulation frames from Rookie through Master. It estimates incoming shot timing, including return paths, and weighs guarding, jumping, closing distance or punishing recovery. Its own moves use ordinary controller inputs, including charge time.

## Reproduce from the repository root

Use Node 24 and Git history including `7403619`. The [harness](../tools/pressure.cjs) loads each version’s own fighter IDs and input masks. `lk` is the shared binding for Cross. Logs stay in a temporary directory.

```sh
work=$(mktemp -d)
git archive 7403619 src/data.js src/engine.js src/bot.js | tar -x -C "$work"
mkdir "$work/mixed"
cp src/data.js src/engine.js "$work/src/bot.js" "$work/mixed/"
RIOT_SOURCE="$work/src" PRESSURE_LOG="$work/old.json" node tools/pressure.cjs 8 lk 3
RIOT_SOURCE="$work/mixed" PRESSURE_LOG="$work/mixed.json" node tools/pressure.cjs 8 lk 3
RIOT_SOURCE=src PRESSURE_LOG="$work/current.json" node tools/pressure.cjs 8 lk 3
RIOT_SOURCE="$work/src" node tools/pressure.cjs 16 lk 3 fast,loose,burst
node tools/pressure.cjs 16 lk 3 fast,loose,burst
node --test tests/loops.test.cjs tests/armor.test.cjs tests/bot-counterplay.test.cjs
```

A wider run covered 13 fixed inputs, including the current Cross sample, throws and Quick specials. Master won all 14,976 matches. The script releases directions too, so repeated down + heavy punch can trigger a double-down special. These simulations exercise predictable inputs. They cannot measure human adaptability, controller latency or online performance.

```sh
node tools/pressure.cjs 8 down+hp,skill,down+skill,lk,grab,lp,hp,hk,down+lp,down+lk,down+hk,left+skill,right+skill 3
```

## Team balance

The [balance test](../tools/balance.cjs) plays 1,500 team draws twice, switching sides and rotating difficulty. The final 3,000 matches had one timeout and no draws. P1 won 1,543 times. The table shows the share of wins when a character was on the team, then when that character led. Since the CPU chooses the moves, a low number could mean the CPU plays that character poorly. These results alone are a weak basis for adjusting damage or health.

| Fighter | Team wins | Lead wins |
| --- | ---: | ---: |
| Kairo | 53.1% | 56.2% |
| Nyx | 52.5% | 51.4% |
| Brass | 52.3% | 53.5% |
| Zuri | 44.9% | 45.0% |
| Rook | 53.0% | 52.5% |
| Akari | 49.2% | 49.6% |
| Hex | 48.2% | 44.9% |
| Volt | 46.8% | 46.9% |

Run `node tools/balance.cjs` to repeat this sample.
