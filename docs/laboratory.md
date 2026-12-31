# Laboratory guide

## Build and play a maze

Choose GridWorld and open Maze builder. The generator uses the configuration seed. The text area accepts rectangular maps from 2 × 2 through 20 × 20. Use one S, one or more G cells, dots for floor, # for walls and X for terminal traps. For example, try this two-goal map.

```text
S..#G
.#...
.X.#.
...G.
```

Validation checks that a safe path exists to at least one goal. Agent directions are up, right, down and left. The slip probability replaces a requested action with a uniform draw. Shortest path uses breadth-first search ignoring slip. Human play uses the first evaluation seed. The server reconstructs each submitted action sequence from that reset. Choose Use demo to create a supervised cloning configuration. Save the actions with Experiment JSON.

## Reward engineering

The grid reward is the step cost or a terminal goal or hazard value. Collisions can add a penalty. Potential shaping adds a multiple of discounted next potential minus current potential, using negative Manhattan distance to the nearest goal and zero terminal potential. Values are divided by scale, then optionally clipped. Clipping can change the optimal policy. Step through a replay and expand Reward components. Counterproductive incentives can make survival more rewarding than completion.

## Training and transfer

Choose a compatible method, set a budget and use Start training. Run one job at a time on a small CPU. The API queues additional jobs. For tabular GridWorld, enter same-sized preliminary maps separated by blank lines. Progression checks the last ten episode successes against the threshold and applies a budget cutoff at episode boundaries. Inspect completed stage ranges. If an episode exhausts the budget, the final stage might never be trained. Evaluation uses the final task.

Select Fine-tune on a completed table to create a child run. State indices must align across layouts. The learner starts with the prior table and a new exploration schedule. Compare the two evaluations. Re-evaluate instead copies the existing model, checks its digest and package versions, and runs fresh episodes without training. Use a different seed, slip probability, track bend or demand level. Keep task identity and network dimensions unchanged. A copied checkpoint has its own report and ID.

## Read the observations

- CartPole displays cart position and pole angle. MountainCar shows position on a sinusoidal hill. Acrobot renders two links from sine and cosine pairs. Pendulum renders the observed angle. Taxi uses the encoded state number.
- DriveLab tracks lateral position, progress, speed, heading, road phase, bend, offset and upcoming centerline. A continuous action adjusts steering and throttle. The track ends at 100 units. The vehicle can leave the road.
- Reach arm and Push arm use joint increments, planar forward kinematics and a target. Push applies a simple contact displacement. Coordinates have arbitrary units.
- Snake, Volley, Brick field, Glider, Treasure, Dodge and Platforms use five direction or wait actions. Glider flaps with Up. The paddle tasks use Left and Right. Some directions have no effect in particular games.
- Inventory, Traffic, Battery and Queue use five allocation levels. The fixed baseline picks the center level. The alternative heuristic reacts to stock, demand, relative queue size or price. Compare costs within the same task.
- The two five-by-five arenas use separate agent colors. Shared team reward appears in both agents’ records. Adding those scores doubles the common reward.

## Inspect decisions

Replay selects a recorded episode and policy. The first frame precedes any action. Each later frame pairs the new observation with the action and reward that led to it. Move the slider to examine individual transitions. The signal chart uses the first component of vector inputs. Only the first episode of each policy appears inline in the report. All new evaluation traces are stored separately under the run ID.

Policy inspector shows per-state table values or network outputs for the initial evaluation observation. Replay buffer slots on off-policy models are bounded samples of stored data. SB3 samples up to 128 slots without replacement. Educational DQNs show recent slots. The separate tabular transition history samples actual updates and does not imply that the algorithm trains from a replay buffer.

Use the Learn page to vary a temporal-difference calculation or test four bandit strategies on a shared matrix of Bernoulli outcomes. Pseudo-regret uses the difference in expected arm rewards. It is distinct from the realized number of rewards.

## Puzzle states

Key and door, Moving barrier and Collect gems encode both the cell and a phase in the integer observation. Divide by 25 and round down to find the phase. The remainder gives the cell. The key opens the central passage, the two gems unlock the exit and the barrier cycles along the middle row. The panel displays the policy for the phase shown in the current frame.

## Driving and transfer

DriveLab's Track editor replaces the generated sine curve with six adjustable road offsets spaced 20 units apart. The centerline interpolates between offsets. Set obstacle distance to zero to disable the obstacle. Enable sensors for left, forward and right ray distances sampled in half-unit increments to 15 units. The overhead drawing scales road length and width differently. Review the recorded position and reward breakdown for quantitative analysis.

For neural fine-tuning, choose a completed run with a digest, select Fine-tune and retain the algorithm, network dimensions, activation and compatible task. The worker copies and verifies the checkpoint before initializing the new policy. It starts a fresh optimizer and empty replay buffer. The SB3 adapter reads the policy state dictionary from the native archive. Independent and shared multi-agent policies retain their architecture. Selecting Fine-tune on a demonstration initializes Q-learning from the action-frequency table, which supplies initial preferences rather than calibrated returns.
