# Methods and compatibility

The installed versions are recorded in each new run. The Studio source label comes from the active environment. The reference suite used NumPy 2.6.0, Gymnasium 1.4.0, PettingZoo 1.28.0, PyTorch 2.16.0 and Stable-Baselines3 2.9.2. See [registry](../backend/world.py) for the exact allowed pairs.

## Finite observations and actions

[Tabular implementation](../backend/train.py) uses zero-initialized arrays unless a compatible table is selected for fine-tuning. An epsilon-greedy agent explores uniformly with probability ε. Otherwise the first maximum wins ties. The exploratory probability declines linearly from its configured value to zero.

| Method | Learning target |
|---|---|
| Q-Learning | Immediate reward plus discounted maximum next value |
| SARSA | Reward plus discounted value of the next action actually selected |
| Expected SARSA | Reward plus discounted mean under the current epsilon-greedy distribution |
| Monte Carlo | Discounted rewards through the end of the recorded episode |

For the first three, the update adds learning rate times target minus current estimate, with the difference taken before multiplying. True termination removes the bootstrap. Time-limit truncation retains it. Every-visit Monte Carlo uses constant-step-size updates in reverse order. A partial final episode produces no Monte Carlo update. Its sampled before/after values reflect the moment of recording.

[Value and policy iteration](../backend/planning.py) enumerate transition probabilities for GridWorld and FrozenLake. Value iteration applies Bellman optimality backups. Policy iteration solves the fixed-policy linear system before improving actions. Both use a discount below one and at most 1,000 sweeps. They solve a stationary model without a time-limit state. The evaluation horizon still applies. A sweep is not an environment interaction.

## Neural policies

[Stable-Baselines3 adapter](../backend/train.py) runs MLP policies on one CPU thread. For architecture settings, hidden layer lists override width. The inspector reports dimensions from instantiated linear layers.

| Method | Mechanism and scope |
|---|---|
| DQN | Discrete, off-policy. Regresses action values against a target network using stored transitions. |
| PPO | On-policy. Clips the probability ratio objective and trains a value function. Batch size must divide rollout length. |
| A2C | On-policy actor and critic with synchronous short rollouts. |
| SAC | Continuous, off-policy. Combines return with stochastic policy entropy. Zero in the entropy controls selects automatic settings. |
| TD3 | Continuous deterministic actor, twin critics, delayed policy updates and target smoothing. |
| DDPG | Continuous deterministic policy gradients with replay and target networks. |

On-policy training may finish a full rollout past the requested budget. Off-policy collection may finish a frequency block. Check actual steps and update count before interpreting any scores. Very short jobs may perform no optimization. Reported action means for continuous on-policy distributions precede action clipping. Stored buffer actions for continuous SB3 methods may use normalized coordinates.

[Educational PyTorch methods](../backend/neural.py) flatten Gymnasium observations. Double DQN selects the next action online and evaluates it with the target network. Dueling DQN combines state value with mean-centered advantages. Both use Huber loss, uniform replay and periodic target copies. REINFORCE weights sampled action log probabilities by discounted returns and updates after whole episodes.

## Multiple learners and imitation

[PettingZoo arenas](../backend/team.py) use simultaneous actions and expose an AEC conversion. Each agent observes its position first and its partner second. Independent Q stores two tables. Shared Q applies both agents’ updates sequentially to one table. Independent PPO uses distinct embedding networks, four clipped updates per collected episode, a return baseline and bootstrap for nonterminal cutoffs. There is no centralized critic.

[Behavior cloning](../backend/play.py) estimates an empirical categorical distribution of demonstrated actions per grid state. Evaluation selects the mode. Unvisited states default to the first action. It is supervised imitation and receives no reward-based updates.

See the [SB3 algorithm matrix](https://stable-baselines3.readthedocs.io/en/master/guide/algos.html), [Gymnasium environment contract](https://gymnasium.farama.org/api/env/) and [PettingZoo parallel interface](https://pettingzoo.farama.org/api/parallel/) for upstream interfaces.
