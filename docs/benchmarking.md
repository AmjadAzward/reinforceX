# Evaluation and benchmark results

Run `uv run python -m experiments.run` to reproduce the [12 CPU examples](../benchmarks/cpu.jsonl). The runner creates temporary model directories, trains, reloads, evaluates, then removes the temporary files. The output retains settings, library versions, completed training episodes, total return of completed episodes, elapsed time and paired evaluation results. An unfinished episode contributes nothing to that training total.

## CPU examples

All rows used training seed 42. The paired evaluation seeds were 100042 through 100051. Scores are arithmetic means across ten separately reset episodes. For two learners, scores refer to player 0 and the random baseline randomizes both players.

| Task | Method | Steps | Trained | Random |
|---|---|---:|---:|---:|
| GridWorld | Q-learning | 5,000 | 9.35 | −5.72 |
| CartPole | PPO | 512 | 9.30 | 26.20 |
| FrozenLake | Q-learning | 5,000 | 0 | 0 |
| FrozenLake | SARSA | 5,000 | 0 | 0 |
| DriveLab | PPO | 128 | 6.549 | 3.011 |
| Snake | DQN | 128 | −5.30 | −5.325 |
| Reach arm | SAC | 128 | −6.692 | −10.092 |
| Inventory | DQN | 256 | −345.81 | 285.72 |
| Team rendezvous | Independent Q | 10,000 | 9.485 | −7.10 |
| Beacon race | Independent PPO | 512 | 0.10 | 0 |
| GridWorld with survival reward | Q-learning | 5,000 | 200 | 70.60 |
| GridWorld | SARSA | 5,000 | −10 | −5.72 |

The survival incentive earned one point per move and one on goal arrival. The trained policy exhausted the 200-step limit without reaching the flag in any evaluation episode. With a step cost of 0.05 and a goal reward of 10, Q-learning reached the flag in all ten. Goal counts measure the intended task. The two reward totals are on different scales.

The short deep-learning runs test execution. CartPole and Inventory scored below random. The 128-step reach run ended before a full training episode completed. The simulation metrics do not demonstrate generalization, convergence or operational readiness.

## Independent training seeds

Run `uv run python -m backend.benchmark --seeds 41 42 43 44 45 --steps 5000`. The [20 runs](../benchmarks/repeated.jsonl) use identical GridWorld settings, learning rate 0.2, discount 0.97 and initial exploration 0.9. Each training seed produces a separate model. Evaluation seeds start at training seed plus 100,000. Ten deterministic rollouts on the same layout repeat the same greedy path. The unit of replication below is a trained model.

| Method | Mean return across five models | Sample SD across models |
|---|---:|---:|
| Q-learning | 9.35 | 0.00 |
| SARSA | 1.61 | 10.60 |
| Expected SARSA | 9.35 | 0.00 |
| Monte Carlo | −2.26 | 10.60 |

The results are sensitive to layout and training budget. A zero observed standard deviation on five models does not establish certainty on new tasks. Use disjoint seeds for tuning and final evaluation. The dashboard overlays raw episode returns by episode, recorded step or elapsed time. A trailing mean uses up to ten observations, including the current episode.

![Experiment comparison](dashboard.png)
