# REINFORCEX — Interactive Reinforcement Learning Laboratory

**Tagline: Learn. Adapt. Evolve.**

## 1. Your role

Act as a senior reinforcement learning researcher, machine learning engineer, deep learning engineer, simulation engineer, mathematical computing specialist, software architect, full-stack developer, UI/UX designer and DevOps engineer.

Build a complete, functional, open-source application named ReinforceX.

ReinforceX is an interactive reinforcement learning laboratory that allows users to design environments, train intelligent agents, configure reward functions, visualize learned policies, evaluate agent behavior and benchmark reinforcement learning algorithms.

The platform should provide selected capabilities inspired by:

- OpenAI Gym
- Gymnasium
- Stable-Baselines3
- Unity ML-Agents
- DeepMind Control Suite
- TensorBoard
- Weights & Biases
- PettingZoo
- Ray RLlib
- NVIDIA Isaac Lab

Do not copy proprietary interfaces, branding or source code.

Create an original and independent application.

Build the entire project inside a single Git repository.

Do not stop at planning, scaffolding, placeholder interfaces or mock implementations.

Implement, integrate, test and document the application.

## 2. Project vision

Traditional machine learning systems learn from existing datasets.

Reinforcement learning agents learn by interacting with environments, taking actions, receiving rewards and improving their behavioral policies.

ReinforceX should make this learning process interactive, observable and accessible.

Users should be able to:

- Select training environments.
- Design custom environments.
- Select reinforcement learning algorithms.
- Configure neural network architectures.
- Configure reward functions.
- Train intelligent agents.
- Observe agents learning in real time.
- Pause and cancel training.
- Save trained models.
- Replay agent behavior.
- Compare learning algorithms.
- Inspect learned policies.
- Analyze exploration and exploitation.
- Conduct reproducible experiments.
- Export trained agents.
- Evaluate agent generalization.
- Investigate reward hacking.
- Train cooperative and competitive agents.

The application must function as a genuine reinforcement learning research and experimentation platform.

It must not become another generic chatbot, AutoML platform or physics simulation dashboard.

## 3. Core principles

Follow these principles:

- Actual reinforcement learning over scripted behavior.
- Reproducible experiments over fabricated results.
- Scientific correctness over decorative visualizations.
- Interactive environments over static dashboards.
- Transparent algorithm implementation.
- Accessible educational explanations.
- CPU-first compatibility.
- Modular environment architecture.
- Fair algorithm comparisons.
- Responsible AI experimentation.

Never fabricate:

- Training rewards.
- Episode results.
- Loss values.
- Agent actions.
- Neural network parameters.
- Learning curves.
- Benchmark results.
- Training durations.
- Evaluation metrics.
- Model checkpoints.

All training visualizations must originate from actual environment interactions and algorithm updates.

## 4. Technology stack

### Frontend

- Next.js with App Router
- TypeScript
- React
- Tailwind CSS
- shadcn/ui
- Lucide React
- Recharts
- Plotly.js
- React Three Fiber
- Three.js
- HTML5 Canvas
- Zustand
- TanStack Query
- Framer Motion
- KaTeX
- Monaco Editor where appropriate

### Backend

- Python
- FastAPI
- Uvicorn
- Pydantic
- SQLAlchemy
- Alembic
- AsyncIO
- WebSockets
- Server-Sent Events
- Pytest

### Reinforcement learning

- Gymnasium
- Stable-Baselines3
- PyTorch
- NumPy
- SciPy
- PettingZoo
- Optional SB3-Contrib
- Optional Ray RLlib
- Optional CleanRL-inspired educational implementations

### Simulation and environments

- Pygame
- Box2D where compatible
- MuJoCo as an optional dependency
- Custom Gymnasium environments
- Custom grid-based environments
- Custom continuous-control environments

### Experiment tracking

- TensorBoard
- Pandas
- Matplotlib
- SQLite
- PostgreSQL
- Optional MLflow integration

### Infrastructure

- Docker
- Docker Compose
- GitHub Actions
- Optional Redis
- Background training workers
- Local artifact storage
- Optional S3-compatible storage

Verify official documentation and current library compatibility.

Pin dependency versions.

Create dependency lockfiles.

Keep advanced simulation dependencies optional.

## 5. Hardware compatibility

The development environment may be an older Intel-based MacBook Air with limited RAM and no dedicated GPU.

Design ReinforceX to support:

- CPU-only training.
- Lightweight environments.
- Small neural networks.
- Configurable training durations.
- Configurable episode limits.
- Configurable replay buffer sizes.
- Limited worker concurrency.
- Headless training.
- Optional GPU acceleration.
- Optional remote training workers.

Detect:

- Operating system.
- CPU architecture.
- Available memory.
- Available CPU cores.
- Python version.
- Node.js version.
- PyTorch device availability.
- CUDA availability.
- Apple MPS availability where supported.
- Installed simulation dependencies.

Provide three installation profiles:

1. Lightweight CPU laboratory.
2. Full reinforcement learning laboratory.
3. Optional GPU and advanced simulation laboratory.

Do not require CUDA.

Do not automatically install large robotics simulators.

Do not require paid AI APIs.

Basic training must work entirely offline after dependencies are installed.

## 6. System architecture

Implement the following modular architecture:

```text
ReinforceX Web Application
            |
            v
       FastAPI API
            |
            v
    Experiment Manager
            |
            v
      Training Worker
            |
     +------+------+
     |             |
     v             v
RL Algorithm    Environment
     |             |
     v             v
Neural Policy   State / Action
     |             |
     +------+------+
            |
            v
    Experience Collection
            |
            v
       Policy Update
            |
            v
   Metrics & Checkpoints
            |
            v
 WebSocket Training Stream
            |
            v
 Interactive Visualization
```

Separate:

- Environment definitions.
- Agent definitions.
- Algorithm implementations.
- Reward functions.
- Training configuration.
- Training workers.
- Experiment tracking.
- Evaluation.
- Replay recording.
- Model persistence.
- Visualization.
- Benchmarking.

Training must not block the FastAPI request loop.

Run training in isolated background processes.

## 7. Reinforcement learning engine

Create a unified reinforcement learning engine.

Support the standard agent-environment interaction cycle:

```text
Observe State
      |
      v
Select Action
      |
      v
Execute Action
      |
      v
Receive Reward
      |
      v
Observe Next State
      |
      v
Update Policy or Value Function
      |
      v
Repeat
```

Support:

- Discrete observation spaces.
- Continuous observation spaces.
- Discrete action spaces.
- Continuous action spaces.
- Multi-discrete action spaces where supported.
- Image observations where supported.
- Dictionary observations where supported.
- Episode termination.
- Episode truncation.
- Environment reset.
- Deterministic seeding.
- Observation normalization.
- Reward normalization.
- Action clipping.
- Environment wrappers.

Follow the actual Gymnasium API.

Correctly distinguish terminated and truncated episode states.

Validate algorithm compatibility with observation and action spaces.

## 8. Supported algorithms

Implement the following algorithms through verified libraries or scientifically correct educational implementations.

### Classical reinforcement learning

- Q-Learning.
- SARSA.
- Monte Carlo control.
- Expected SARSA where practical.
- Value iteration for known finite MDPs.
- Policy iteration for known finite MDPs.

### Value-based deep reinforcement learning

- Deep Q-Network (DQN).
- Double DQN.
- Dueling DQN where separately implemented and tested.

### Policy gradient methods

- REINFORCE.
- Advantage Actor-Critic (A2C).
- Proximal Policy Optimization (PPO).

### Continuous-control algorithms

- Soft Actor-Critic (SAC).
- Deep Deterministic Policy Gradient (DDPG).
- Twin Delayed DDPG (TD3).

### Optional advanced algorithms

- Recurrent PPO.
- Distributional DQN.
- Maskable PPO.
- Trust Region Policy Optimization where supported.
- Multi-agent PPO.
- Independent Q-Learning.

Use Stable-Baselines3 for supported production-style algorithms.

Use SB3-Contrib only for verified supported implementations.

Do not claim that every algorithm is provided natively by Stable-Baselines3.

Implement educational algorithms separately.

Display the actual implementation source and version for every algorithm.

## 9. Algorithm configuration studio

Allow users to configure supported hyperparameters.

Common parameters:

- Learning rate.
- Discount factor.
- Total training timesteps.
- Maximum episode length.
- Random seed.
- Neural network architecture.
- Activation function.
- Optimizer where supported.
- Device.
- Evaluation frequency.
- Checkpoint frequency.

DQN parameters:

- Replay buffer size.
- Batch size.
- Exploration fraction.
- Initial epsilon.
- Final epsilon.
- Target network update interval.
- Training frequency.
- Gradient steps.
- Learning starts.

PPO parameters:

- Rollout length.
- Batch size.
- Number of epochs.
- Clipping range.
- GAE lambda.
- Entropy coefficient.
- Value function coefficient.
- Maximum gradient norm.

SAC parameters:

- Replay buffer size.
- Batch size.
- Entropy coefficient.
- Target entropy.
- Tau.
- Learning starts.
- Training frequency.
- Gradient steps.

Only display parameters supported by the selected implementation.

Validate incompatible parameter combinations.

Provide:

- Beginner presets.
- Balanced presets.
- Research presets.
- Custom configuration.
- Reset to defaults.
- Configuration import.
- Configuration export.

## 10. Neural network architecture builder

Create an interactive policy network configuration studio.

Support:

- Multilayer perceptrons.
- Convolutional neural networks where supported.
- Separate policy and value networks.
- Shared feature extractors.
- Recurrent networks through compatible algorithms.

Allow configuration of:

- Hidden layer count.
- Hidden layer dimensions.
- Activation functions.
- Feature extractor.
- Policy architecture.
- Value network architecture.
- Initialization strategy where supported.

Visualize:

- Input layer.
- Hidden layers.
- Output layer.
- Tensor dimensions.
- Trainable parameter count.
- Network architecture.

Calculate actual parameter counts from the instantiated model.

Do not display decorative neural network activity as measured neuron activation.

If activation visualization is implemented, collect real activations through supported model hooks.

## 11. Environment registry

Create a centralized environment registry.

Each environment should contain:

- Environment ID.
- Name.
- Description.
- Category.
- Difficulty.
- Observation space.
- Action space.
- Reward specification.
- Termination conditions.
- Truncation conditions.
- Rendering capabilities.
- Supported algorithms.
- Required dependencies.
- Hardware requirements.
- Version.
- Availability status.

Environment categories:

- Grid environments.
- Maze environments.
- Classic control.
- Driving simulations.
- Games.
- Robotics.
- Resource management.
- Multi-agent environments.
- Custom environments.

Display unavailable environments with clear installation requirements.

Do not substitute unsupported environments with unrelated animations.

## 12. MazeLab

Build a complete maze navigation laboratory.

Features:

- Interactive maze generation.
- Custom maze dimensions.
- Random maze generation.
- User-designed maze layouts.
- Start position.
- Goal position.
- Walls.
- Obstacles.
- Traps.
- Multiple goals.
- Moving obstacles where supported.

Agent actions:

- Move up.
- Move down.
- Move left.
- Move right.
- Optional stay action.

Reward options:

- Goal reward.
- Movement penalty.
- Collision penalty.
- Trap penalty.
- Distance-based shaping.
- Exploration bonus.

Support:

- Q-Learning.
- SARSA.
- DQN.
- PPO where appropriate.

Visualize:

- Agent position.
- Visited cells.
- State visitation heatmap.
- Learned Q-values.
- Policy arrows.
- Exploration history.
- Episode path.
- Shortest valid path baseline.

Implement deterministic maze seeds.

Provide a maze editor where users can draw walls, goals and obstacles.

Validate that a reachable goal exists unless intentionally creating an unsolvable experiment.

## 13. GridWorld laboratory

Implement configurable grid-based reinforcement learning environments.

Environment types:

- Basic GridWorld.
- Frozen Lake.
- Cliff Walking.
- Treasure Hunt.
- Key and Door.
- Resource Collection.
- Dynamic Obstacle Grid.
- Stochastic Navigation.

Support:

- Deterministic transitions.
- Stochastic transitions.
- Terminal states.
- Reward maps.
- Custom transition probabilities.
- Action restrictions.
- Configurable grid sizes.

Visualize:

- State values.
- Action values.
- Policy direction.
- State transition probabilities.
- Bellman updates.
- State visitation frequency.

Provide step-by-step educational mode.

Allow users to inspect individual Q-table updates.

## 14. BalanceLab

Implement classic control environments using Gymnasium.

Support available environments such as:

- CartPole.
- Pendulum.
- MountainCar.
- Continuous MountainCar.
- Acrobot.

Verify actual environment IDs.

Features:

- Live environment visualization.
- Agent action display.
- Position and velocity charts.
- Angle visualization.
- Episode reward tracking.
- Failure condition display.
- Training replay.

Allow compatible algorithms to be selected automatically.

Do not allow discrete-only algorithms to train directly on continuous action spaces without an explicitly implemented and documented discretization wrapper.

## 15. DriveLab

Create a lightweight 2D autonomous driving environment.

The environment must be a genuine reinforcement learning task.

Features:

- Procedurally generated tracks.
- Custom track editor.
- Road boundaries.
- Checkpoints.
- Finish line.
- Vehicle position.
- Vehicle velocity.
- Steering.
- Acceleration.
- Braking.
- Collision detection.
- Optional static obstacles.

Observations may include:

- Vehicle speed.
- Vehicle heading.
- Track-relative position.
- Distance to boundaries.
- Ray-cast sensor distances.
- Checkpoint direction.

Actions:

- Discrete steering and acceleration for simplified environments.
- Continuous steering and acceleration for advanced environments.

Reward components:

- Forward progress.
- Checkpoint completion.
- Lap completion.
- Collision penalty.
- Off-track penalty.
- Reverse movement penalty.
- Excessive steering penalty.

Visualize:

- Vehicle movement.
- Sensor rays.
- Agent trajectory.
- Track progress.
- Lap times.
- Reward components.
- Collision events.

Support compatible algorithms such as PPO, SAC, TD3 and DQN for appropriate action spaces.

Keep this module strictly within simulation.

Do not provide real-world autonomous vehicle deployment functionality.

## 16. GameLab

Create reinforcement learning environments based on lightweight games.

Include:

- Snake.
- Pong.
- Flappy Bird-inspired obstacle navigation.
- Breakout-inspired paddle game.
- Treasure collection.
- Obstacle avoidance.
- Simple platform navigation.

Use original game assets and implementations.

Each game must implement the Gymnasium interface.

Support:

- State-based observations.
- Optional image-based observations.
- Configurable game difficulty.
- Reward configuration.
- Episode limits.
- Human play mode.
- Random agent baseline.
- Trained agent mode.

Allow users to compare their own gameplay with trained agent performance.

Do not use scripted game-playing logic while claiming the behavior was learned.

## 17. RoboLab

Create an optional robotics reinforcement learning laboratory.

Start with lightweight simulated robotics environments.

Support:

- Two-dimensional robotic arm.
- Target reaching.
- Joint control.
- Object positioning.
- Obstacle avoidance.
- Simplified grasping tasks where implemented.

Optional advanced environments:

- MuJoCo Reacher.
- Hopper.
- Walker2d.
- HalfCheetah.
- Ant.

Verify available environments and dependencies.

Visualize:

- Joint positions.
- Joint angles.
- End-effector position.
- Target distance.
- Applied actions.
- Episode rewards.
- Success rates.

Use continuous-control algorithms where appropriate.

Provide a lightweight custom robotic arm environment that does not require MuJoCo.

Clearly distinguish educational simulations from engineering-grade robotics systems.

## 18. ResourceLab

Create reinforcement learning environments for resource management.

Environment examples:

- Inventory replenishment.
- Warehouse resource allocation.
- Energy storage management.
- Queue management.
- Traffic signal control.
- Job scheduling.
- Server workload allocation.

Support:

- Configurable demand patterns.
- Resource capacity.
- Operating constraints.
- Reward configuration.
- Episode duration.
- Randomized environment conditions.

Compare trained agents against:

- Random policies.
- Fixed policies.
- Simple heuristics.
- Appropriate optimization baselines where available.

Use simulated data by default.

Do not claim simulated policies are ready for real-world operational deployment.

## 19. MultiAgentLab

Implement genuine multi-agent reinforcement learning environments.

Use PettingZoo as the primary environment interface.

Support compatible environments such as:

- Cooperative navigation.
- Predator-prey simulations.
- Competitive resource collection.
- Cooperative transport.
- Multi-agent pursuit.
- Team-based grid navigation.
- Traffic coordination.

Support:

- Cooperative rewards.
- Competitive rewards.
- Individual rewards.
- Shared rewards.
- Independent policies.
- Shared policies where compatible.
- Agent-specific observations.
- Agent-specific action spaces.

Implement:

- Independent Q-Learning for simple environments.
- Independent PPO where supported.
- Optional centralized training with decentralized execution.
- Optional RLlib integration for verified multi-agent algorithms.

Correctly handle PettingZoo AEC and Parallel APIs.

Do not assume single-agent Stable-Baselines3 algorithms automatically support arbitrary multi-agent environments.

Clearly document any wrappers or training adaptations.

Visualize:

- Individual agents.
- Agent trajectories.
- Per-agent rewards.
- Team rewards.
- Cooperation indicators.
- Competition outcomes.
- Policy behavior.

Do not recreate SwarmX.

These agents must learn through environmental interaction rather than LLM communication.

## 20. Custom environment builder

Create a visual environment design studio.

Allow users to configure:

- Environment dimensions.
- Agent count.
- Starting positions.
- Goal positions.
- Obstacles.
- Boundaries.
- Resources.
- Action definitions.
- Observation definitions.
- Reward rules.
- Termination conditions.
- Episode length.
- Randomization settings.

Support drag-and-drop environment elements.

Provide:

- Grid editor.
- Object inspector.
- Environment preview.
- Human play testing.
- Random agent testing.
- Environment validation.
- Environment export.
- Environment import.

Use a validated declarative JSON configuration.

Do not execute arbitrary user-supplied Python code on the host.

Advanced custom Python environments may be supported through explicitly trusted local developer plugins.

Disable untrusted executable environment plugins by default.

## 21. Reward Studio

Create a dedicated reward engineering workspace.

Allow users to define reward components such as:

- Goal completion.
- Distance improvement.
- Time penalty.
- Collision penalty.
- Resource collection.
- Survival reward.
- Exploration reward.
- Energy consumption.
- Action smoothness.
- Constraint violations.
- Team cooperation.

Support:

- Reward component weights.
- Positive rewards.
- Negative rewards.
- Terminal rewards.
- Dense rewards.
- Sparse rewards.
- Potential-based reward shaping where appropriate.
- Reward clipping.
- Reward normalization.

Display a reward breakdown for every recorded step.

Provide:

- Reward function preview.
- Reward distribution.
- Cumulative reward.
- Component contribution charts.
- Reward configuration comparison.
- Reward sensitivity experiments.

Use a safe declarative reward expression system.

Do not use unrestricted eval or exec.

Explain how poorly designed rewards can produce unintended behavior.

## 22. Reward hacking laboratory

Create educational experiments demonstrating reward misspecification.

Example scenarios:

- An agent repeatedly collects a small reward instead of reaching the intended goal.
- An agent remains in a safe location to maximize survival reward.
- An agent exploits an incomplete checkpoint reward.
- An agent optimizes a proxy metric without completing the real objective.

Provide:

- Intended objective.
- Configured reward function.
- Actual learned behavior.
- Reward component breakdown.
- Revised reward configuration.
- Before-and-after evaluation.

Use actual trained policies.

Do not script an exploit and claim it was discovered by reinforcement learning.

Keep all experiments inside harmless simulated environments.

## 23. Training Studio

Build the central training configuration workspace.

Workflow:

```text
Select Environment
        |
        v
Select Algorithm
        |
        v
Configure Hyperparameters
        |
        v
Configure Policy Network
        |
        v
Configure Reward Function
        |
        v
Validate Compatibility
        |
        v
Start Training
        |
        v
Monitor Learning
        |
        v
Save Checkpoint
        |
        v
Evaluate Agent
```

Features:

- Environment selection.
- Algorithm selection.
- Hyperparameter configuration.
- Neural network configuration.
- Reward configuration.
- Training device selection.
- Seed configuration.
- Training budget.
- Checkpoint configuration.
- Evaluation configuration.
- Configuration summary.

Allow users to:

- Start training.
- Pause where supported.
- Resume from compatible checkpoints.
- Cancel training.
- Retry failed training.
- Duplicate experiments.
- Export configurations.

Clearly distinguish pausing an active worker from restarting training using a saved checkpoint.

Do not promise exact training continuation when optimizer state, replay buffers or environment state have not been preserved.

## 24. Real-time training monitor

Create an interactive training command center.

Display actual:

- Current training timestep.
- Completed episodes.
- Current episode reward.
- Mean episode reward.
- Episode length.
- Success rate.
- Exploration rate.
- Learning rate.
- Training speed.
- Elapsed time.
- Checkpoint status.
- CPU usage where measurable.
- Memory usage where measurable.
- GPU usage where supported.

Algorithm-specific metrics may include:

- Policy loss.
- Value loss.
- Critic loss.
- Actor loss.
- Entropy.
- Approximate KL divergence.
- Explained variance.
- Q-value statistics.
- Replay buffer utilization.

Only display metrics emitted by the actual selected implementation.

Do not manufacture missing loss values.

Use WebSockets or Server-Sent Events for real-time updates.

Throttle visualization updates to avoid slowing training.

## 25. Live agent visualization

Create a central interactive environment canvas.

Features:

- Real-time agent rendering.
- Play and pause controls.
- Step-by-step mode.
- Playback speed adjustment.
- Camera controls where applicable.
- Agent trajectory.
- Current observation.
- Current action.
- Current reward.
- Episode progress.
- Environment reset.

Allow users to switch between:

- Training visualization.
- Evaluation visualization.
- Human control.
- Random policy.
- Heuristic baseline.
- Trained policy.

Training may run headlessly for performance.

When rendering a separate evaluation environment, clearly label it as evaluation rather than the exact active training environment.

Do not interpolate fabricated learning behavior.

## 26. Experience replay inspector

For compatible off-policy algorithms, create an experience replay inspection workspace.

Display sampled transition information:

- Observation.
- Action.
- Reward.
- Next observation.
- Termination status.
- Truncation status where preserved.
- Transition index.
- Replay buffer occupancy.

Support:

- Transition sampling.
- Reward distribution.
- Action distribution.
- State distribution.
- Recent experiences.
- Replay buffer utilization.

For prioritized replay implementations, display actual priorities and sampling weights.

Do not expose replay buffer features for algorithms that do not use experience replay.

Use bounded sampling to prevent excessive memory usage.

## 27. Policy Inspector

Create a dedicated learned policy analysis workspace.

For tabular algorithms:

- Q-table.
- State-value heatmap.
- Action-value heatmap.
- Policy arrows.
- Greedy action.
- Exploration probability.

For deep reinforcement learning:

- Action probabilities where applicable.
- Action distribution.
- Value function estimates.
- Q-value estimates.
- Policy entropy.
- Observation sensitivity where supported.
- Actual neural network activation summaries.

For continuous-control policies:

- Action mean.
- Action variance where available.
- Action range.
- Control signal history.
- Policy response to selected observations.

Allow users to inspect policy behavior under controlled state changes.

Clearly distinguish deterministic and stochastic action selection.

Do not interpret model internals beyond what the implemented analysis supports.

## 28. Exploration versus exploitation laboratory

Create educational visualizations for exploration strategies.

Support:

- Epsilon-greedy exploration.
- Softmax exploration where implemented.
- Random exploration.
- Upper confidence bound for bandit experiments.
- Thompson sampling for compatible bandit experiments.
- Entropy-based exploration where supported.
- Action noise for compatible continuous-control algorithms.

Visualize:

- Exploration probability.
- Action selection frequency.
- State visitation.
- Reward progression.
- Exploration schedule.
- Cumulative regret for bandit environments.

Provide interactive multi-armed bandit experiments.

Allow users to compare exploration strategies using identical reward distributions and seeds.

## 29. Mathematical learning laboratory

Create an educational section explaining reinforcement learning fundamentals.

Topics:

- Markov Decision Processes.
- States.
- Actions.
- Rewards.
- Policies.
- State-value functions.
- Action-value functions.
- Discounted returns.
- Bellman equations.
- Temporal difference learning.
- Monte Carlo learning.
- Policy gradients.
- Actor-critic architecture.
- Advantage estimation.
- Experience replay.
- Target networks.
- PPO clipping.
- Maximum entropy reinforcement learning.

Render mathematical equations using KaTeX.

Include interactive demonstrations.

Example Q-Learning update:

```text
Q(s,a) ← Q(s,a) + α[r + γ max Q(s',a') - Q(s,a)]
```

Show actual numerical calculations for selected transitions.

Correctly handle terminal transitions.

Explain algorithm assumptions and limitations.

Do not fabricate research citations.

## 30. Experiment management

Create a complete reinforcement learning experiment registry.

Each experiment should contain:

- Experiment ID.
- Name.
- Description.
- Environment.
- Environment version.
- Algorithm.
- Algorithm implementation version.
- Hyperparameters.
- Policy architecture.
- Reward configuration.
- Random seed.
- Training budget.
- Training device.
- Start time.
- End time.
- Status.
- Metrics.
- Checkpoints.
- Evaluation results.
- Notes.
- Tags.

Features:

- Create experiment.
- Duplicate experiment.
- Rename experiment.
- Archive experiment.
- Delete experiment.
- Search experiments.
- Filter experiments.
- Compare experiments.
- Export experiments.
- Reproduce experiments.

Store immutable configuration snapshots for completed runs.

Record relevant software versions.

## 31. Experiment comparison laboratory

Allow users to compare multiple training runs.

Comparison metrics:

- Mean episode reward.
- Median episode reward.
- Reward variance.
- Success rate.
- Episode length.
- Sample efficiency.
- Training duration.
- Evaluation return.
- Environment interactions.
- Resource consumption where measured.

Visualizations:

- Learning curves.
- Smoothed learning curves.
- Raw episode rewards.
- Reward distributions.
- Success rate progression.
- Training time comparison.
- Algorithm comparison.
- Multi-seed confidence intervals where appropriate.

Allow users to align experiments by:

- Training timesteps.
- Episodes.
- Wall-clock time.

Clearly identify the smoothing method.

Do not hide raw results.

Only calculate uncertainty intervals from appropriate repeated experiments.

## 32. Agent evaluation laboratory

Create a dedicated evaluation system.

Evaluate trained agents using:

- Separate evaluation environments.
- Fixed evaluation seeds.
- Unseen environment seeds.
- Configurable episode counts.
- Deterministic policies where supported.
- Stochastic policies where supported.

Calculate:

- Mean return.
- Standard deviation of return.
- Median return.
- Minimum return.
- Maximum return.
- Success rate.
- Mean episode length.
- Constraint violation rate.
- Collision rate where relevant.
- Task completion time.
- Generalization performance.

Compare against:

- Random policy.
- Untrained policy.
- Heuristic policy.
- Previously trained policy.
- Optimal policy for small solvable environments where available.

Do not use training reward alone as proof of generalization.

Evaluation must not update the trained policy unless explicitly starting a new training run.

## 33. Generalization and robustness testing

Allow users to evaluate policies under controlled environment changes.

Examples:

- Different maze layouts.
- Different starting positions.
- Different track layouts.
- Different obstacle locations.
- Observation noise.
- Action noise.
- Changed environment dynamics.
- Different resource demand patterns.
- Different opponent policies.

Display:

- Original environment performance.
- Modified environment performance.
- Performance degradation.
- Success rate differences.
- Failure cases.
- Evaluation configuration.

Clearly distinguish in-distribution and out-of-distribution evaluations.

Do not claim robust real-world behavior based solely on simulated tests.

## 34. Hyperparameter optimization

Implement reinforcement learning-specific hyperparameter search.

Support:

- Manual experiments.
- Grid search.
- Random search.
- Optional Optuna integration.
- Optional successive halving where appropriate.

Configurable search spaces:

- Learning rate.
- Discount factor.
- Batch size.
- Network dimensions.
- Exploration schedule.
- PPO clipping range.
- Entropy coefficient.
- Replay buffer size.

Allow users to define:

- Maximum trials.
- Training budget per trial.
- Evaluation budget.
- Objective metric.
- Random seeds.
- Worker concurrency.
- Early stopping criteria.

Prevent unbounded resource consumption.

Use separate evaluation episodes for model selection.

Report actual trial results.

Do not recreate ModelForge's general-purpose AutoML functionality.

Keep optimization specific to reinforcement learning.

## 35. Benchmark laboratory

Create a scientifically transparent RL benchmark system.

Compare:

- Q-Learning versus SARSA.
- DQN versus PPO.
- PPO versus A2C.
- PPO versus SAC on compatible continuous environments.
- SAC versus TD3.
- Different policy architectures.
- Different reward functions.
- Different exploration strategies.

Benchmark environments:

- GridWorld.
- MazeLab.
- CartPole.
- MountainCar.
- Pendulum.
- DriveLab.
- Selected compatible multi-agent environments.

Ensure fair comparisons through:

- Identical environment versions.
- Comparable training budgets.
- Identical evaluation protocols.
- Multiple random seeds.
- Equivalent hardware where possible.
- Recorded dependency versions.

Measure:

- Sample efficiency.
- Final evaluation return.
- Success rate.
- Training time.
- Stability across seeds.
- Memory usage where measurable.

Do not declare one algorithm universally superior.

Explain that performance depends on environment structure, reward design and hyperparameters.

## 36. Curriculum learning

Implement optional curriculum-based training.

Allow environments to increase difficulty through predefined stages.

Example:

```text
Small Maze
    |
    v
Larger Maze
    |
    v
Maze With Traps
    |
    v
Stochastic Maze
    |
    v
Unseen Maze Evaluation
```

Support:

- Manual curriculum stages.
- Performance-based progression.
- Configurable progression thresholds.
- Maximum stage duration.
- Stage-specific environment configuration.
- Curriculum history.

Validate observation and action space compatibility between stages.

If incompatible, require a documented transfer mechanism or a new policy.

Do not silently reuse incompatible models.

## 37. Transfer learning and fine-tuning

Allow users to initialize compatible agents from existing checkpoints.

Support:

- Load pretrained policy.
- Continue training.
- Fine-tune on modified environments.
- Transfer compatible feature extractors.
- Compare initial and fine-tuned performance.

Validate:

- Algorithm compatibility.
- Observation space compatibility.
- Action space compatibility.
- Network architecture compatibility.
- Checkpoint format.
- Dependency version compatibility.

Record parent checkpoint relationships.

Do not claim successful transfer without actual evaluation.

## 38. Model registry

Create a trained agent model registry.

Each model should contain:

- Model ID.
- Model name.
- Algorithm.
- Environment.
- Environment version.
- Training experiment.
- Training timesteps.
- Policy architecture.
- Checkpoint format.
- File size.
- Integrity hash.
- Evaluation metrics.
- Creation date.
- Version.
- Compatibility information.

Features:

- Save model.
- Load model.
- Rename model.
- Version model.
- Compare models.
- Evaluate model.
- Export model.
- Delete model.

Support native Stable-Baselines3 checkpoint formats.

Support PyTorch state dictionaries where appropriate.

Use safer serialization formats when technically supported.

Treat imported model artifacts as untrusted.

Do not load arbitrary pickle-based checkpoints from untrusted sources.

Document supported trusted import workflows.

## 39. Replay Studio

Create an interactive recorded episode replay system.

Store:

- Episode ID.
- Environment configuration.
- Random seed.
- Initial state where supported.
- Observations.
- Actions.
- Rewards.
- Termination status.
- Truncation status.
- Agent checkpoint reference.
- Frame data where required.

Features:

- Play.
- Pause.
- Restart.
- Step forward.
- Step backward through recorded states.
- Playback speed.
- Timeline navigation.
- Reward event markers.
- Action inspection.
- Observation inspection.
- Episode summary.

Replay must reconstruct actual recorded interactions.

Do not re-run a stochastic environment and present the resulting trajectory as an exact replay.

Use recorded states or frames when deterministic reconstruction is unavailable.

## 40. Human versus AI mode

Allow users to interact with compatible environments manually.

Support:

- Keyboard controls.
- Mouse controls where appropriate.
- Touch controls for supported mobile environments.
- Manual action selection.
- Episode restart.
- Score tracking.

Compare:

- Human performance.
- Random agent performance.
- Trained agent performance.
- Heuristic baseline performance.

Use identical environment rules.

Clearly distinguish human-generated and agent-generated trajectories.

Optional demonstration collection may store user trajectories for educational imitation learning experiments.

Do not collect personal information unnecessarily.

## 41. Imitation learning laboratory

Implement an optional advanced module.

Support:

- Demonstration recording.
- Demonstration dataset management.
- Behavior cloning.
- Evaluation of cloned policies.
- Optional DAgger where correctly implemented.
- Optional compatible imitation learning libraries.

Allow users to:

- Record successful trajectories.
- Inspect demonstration quality.
- Train a supervised policy from demonstrations.
- Evaluate the cloned policy.
- Fine-tune compatible policies with reinforcement learning.

Clearly distinguish imitation learning from reinforcement learning.

Document distribution shift and compounding error limitations.

Do not claim a policy learned through rewards if it was trained solely on demonstrations.

## 42. Training job management

Create a background training job system.

Job statuses:

- Queued.
- Initializing.
- Training.
- Evaluating.
- Saving checkpoint.
- Pausing.
- Paused.
- Resuming.
- Cancelling.
- Cancelled.
- Completed.
- Failed.
- Interrupted.

Each job should contain:

- Job ID.
- Experiment ID.
- Worker ID.
- Current status.
- Training timestep.
- Configured training budget.
- Elapsed time.
- Last heartbeat.
- Latest checkpoint.
- Error details.

Features:

- Queue training jobs.
- Cancel queued jobs.
- Cancel active jobs.
- Pause supported jobs.
- Resume compatible jobs.
- Inspect logs.
- Retry failed jobs.
- Recover interrupted jobs where possible.

Use process isolation.

Prevent orphaned training workers.

Implement graceful shutdown and checkpoint handling.

## 43. Resource management

Implement configurable resource limits.

Support:

- Maximum training timesteps.
- Maximum episode length.
- Maximum concurrent jobs.
- Maximum environment instances.
- Maximum replay buffer size.
- Maximum model parameter count where practical.
- Maximum training duration.
- Maximum artifact storage.
- CPU thread limits.
- Memory limits where supported.

Provide a system resource monitor.

Use conservative defaults for older computers.

Allow users to run training without live rendering.

Do not start expensive training jobs automatically when the application launches.

## 44. Main dashboard

Create a professional reinforcement learning dashboard.

Display actual application statistics:

- Total experiments.
- Active training jobs.
- Completed experiments.
- Failed experiments.
- Available environments.
- Available algorithms.
- Saved agents.
- Recorded episodes.
- Completed benchmarks.
- Total environment interactions.
- Total recorded training time.

Dashboard sections:

- Recent experiments.
- Active training.
- Recent learning curves.
- Environment library.
- Saved agents.
- Evaluation results.
- Benchmark comparisons.
- System health.
- Quick-start experiments.

Do not populate fabricated training activity.

Provide meaningful empty states.

## 45. Application routes

Create routes similar to:

```text
/
/dashboard
/environments
/environments/[id]
/environments/builder
/lab
/lab/maze
/lab/gridworld
/lab/balance
/lab/drive
/lab/games
/lab/robotics
/lab/resources
/lab/multi-agent
/algorithms
/algorithms/[id]
/training
/training/new
/training/[id]
/experiments
/experiments/[id]
/experiments/compare
/rewards
/rewards/studio
/rewards/hacking
/policy-inspector
/replay
/replay/[id]
/models
/models/[id]
/evaluation
/benchmarks
/optimization
/curriculum
/imitation
/human-vs-ai
/learn
/jobs
/system
/api-playground
/settings
/docs
/about
```

Use contextual navigation.

Avoid creating redundant pages that duplicate identical functionality.

## 46. UI/UX design system

Design ReinforceX as a premium scientific experimentation workstation.

The application should combine:

- Interactive simulation laboratory.
- Reinforcement learning research interface.
- Real-time training monitor.
- Developer tooling.
- Educational visualizations.

Visual direction:

- Dark scientific interface.
- Environment-first design.
- Electric lime accents.
- Teal analytical visualizations.
- Professional technical typography.
- Compact information density.
- Responsive layouts.
- Optional light theme.

Color palette:

```text
Background:       #080C10
Workspace:        #0D141B
Surface:          #121C25
Card:             #192631
Border:           #2A3B49
Primary:          #A3E635
Secondary:        #14B8A6
Accent:           #38BDF8
Success:          #22C55E
Warning:          #F59E0B
Error:            #EF4444
Primary Text:     #F1F5F9
Secondary Text:   #94A3B8
```

Typography:

- Geist or Inter for interface text.
- JetBrains Mono for technical values and configurations.

Include:

- Collapsible sidebar.
- Experiment selector.
- Command palette.
- Global search.
- Breadcrumbs.
- Resizable panels.
- Interactive charts.
- Accessible tooltips.
- Keyboard shortcuts.
- Loading states.
- Empty states.
- Error boundaries.
- Toast notifications.
- Confirmation dialogs.

Use Lucide icons.

Do not use emojis as interface icons.

Avoid excessive gradients, glassmorphism and decorative animations.

Do not make the application look like a generic AI chatbot or SaaS template.

## 47. Training laboratory interface

Create a professional workspace similar to:

```text
+-------------------------------------------------------------+
| ReinforceX | Environment | Algorithm | Training Controls    |
+--------------+-----------------------------+----------------+
|              |                             |                |
| Environments |      LIVE ENVIRONMENT       | Agent State    |
|              |                             |                |
| Algorithms   |         Agent / Maze        | Observations   |
|              |                             |                |
| Experiments  |         Simulation          | Actions        |
|              |                             |                |
| Models       |         Visualization       | Rewards        |
|              |                             |                |
+--------------+-----------------------------+----------------+
| Learning Curve | Episode Rewards | Loss | Logs | Resources |
+-------------------------------------------------------------+
```

The environment canvas must be the central experience.

Provide:

- Fullscreen simulation.
- Resizable inspector panels.
- Training controls.
- Environment configuration.
- Live reward breakdown.
- Episode timeline.
- Interactive charts.
- Agent state inspection.

For mobile devices, collapse secondary panels into accessible drawers.

## 48. Landing page

Create an immersive public landing page.

Include:

- ReinforceX branding.
- Product tagline.
- Interactive reinforcement learning demonstration.
- Environment previews.
- Supported algorithms.
- Training Studio preview.
- Reward Studio preview.
- Agent evaluation.
- Multi-agent learning.
- Educational capabilities.
- Open-source information.
- Technology stack.
- Getting started.
- Documentation links.
- GitHub repository link when configured.

Use actual application screenshots after implementation.

An interactive browser demonstration may use a genuine lightweight Q-Learning implementation.

Clearly label browser-based demonstrations separately from backend training.

Do not advertise fabricated benchmark results.

## 49. REST API

Implement versioned endpoints.

```text
GET    /api/v1/health
GET    /api/v1/system
GET    /api/v1/stats
GET    /api/v1/capabilities

GET    /api/v1/environments
GET    /api/v1/environments/{id}
POST   /api/v1/environments/custom
PATCH  /api/v1/environments/custom/{id}
DELETE /api/v1/environments/custom/{id}
POST   /api/v1/environments/validate

GET    /api/v1/algorithms
GET    /api/v1/algorithms/{id}
POST   /api/v1/algorithms/validate

GET    /api/v1/experiments
POST   /api/v1/experiments
GET    /api/v1/experiments/{id}
PATCH  /api/v1/experiments/{id}
DELETE /api/v1/experiments/{id}
POST   /api/v1/experiments/compare

POST   /api/v1/training/start
GET    /api/v1/training/{id}
POST   /api/v1/training/{id}/pause
POST   /api/v1/training/{id}/resume
POST   /api/v1/training/{id}/cancel
GET    /api/v1/training/{id}/metrics
GET    /api/v1/training/{id}/logs
GET    /api/v1/training/{id}/checkpoints

GET    /api/v1/rewards
POST   /api/v1/rewards
POST   /api/v1/rewards/validate

GET    /api/v1/models
GET    /api/v1/models/{id}
POST   /api/v1/models/import
GET    /api/v1/models/{id}/download
DELETE /api/v1/models/{id}

POST   /api/v1/evaluation
GET    /api/v1/evaluation/{id}

POST   /api/v1/benchmarks
GET    /api/v1/benchmarks/{id}

POST   /api/v1/optimization
GET    /api/v1/optimization/{id}

GET    /api/v1/replays
GET    /api/v1/replays/{id}
GET    /api/v1/replays/{id}/download

GET    /api/v1/jobs
GET    /api/v1/jobs/{id}
POST   /api/v1/jobs/{id}/cancel

GET    /api/v1/settings
PATCH  /api/v1/settings
```

Implement:

- OpenAPI documentation.
- Request validation.
- Structured error responses.
- Pagination.
- Authentication for hosted mode.
- Authorization.
- Rate limiting.
- Request identifiers.
- Resource limit enforcement.

Only expose implemented endpoints.

## 50. Real-time communication API

Implement WebSocket or SSE endpoints.

Example:

```text
WS /api/v1/ws/training/{training_id}
WS /api/v1/ws/environment/{session_id}
WS /api/v1/ws/jobs
```

Event types:

- training.started
- training.progress
- training.paused
- training.resumed
- training.completed
- training.failed
- training.cancelled
- episode.started
- episode.completed
- metrics.updated
- environment.frame
- environment.state
- checkpoint.saved
- evaluation.completed
- job.status_changed

Implement:

- Event sequence numbers.
- Reconnection.
- Heartbeats.
- Bounded event queues.
- Backpressure.
- Event throttling.
- Authorized subscriptions.
- Missed-event recovery where practical.

Do not stream every training step by default.

Allow configurable visualization frequencies.

## 51. Database design

Create database models for:

- Users where authentication is enabled.
- Workspaces.
- Environments.
- Environment versions.
- Custom environment configurations.
- Algorithms.
- Reward configurations.
- Policy architectures.
- Experiments.
- Training runs.
- Training jobs.
- Training metrics.
- Episode summaries.
- Checkpoints.
- Saved models.
- Evaluation runs.
- Evaluation episodes.
- Benchmark runs.
- Optimization trials.
- Curriculum configurations.
- Replay recordings.
- Demonstration datasets.
- Artifacts.
- Application settings.

Use:

- Primary keys.
- Foreign keys.
- Indexes.
- Transactions.
- Unique constraints.
- Database migrations.

Store large checkpoints and replay files outside the relational database.

Use SQLite for local development.

Support PostgreSQL for hosted deployments.

## 52. Report generation

Generate professional reinforcement learning experiment reports.

Supported formats:

- PDF.
- HTML.
- Markdown.
- JSON.
- CSV.

Reports should include:

- ReinforceX branding.
- Experiment information.
- Environment configuration.
- Algorithm configuration.
- Neural network architecture.
- Reward configuration.
- Training budget.
- Random seeds.
- Software versions.
- Learning curves.
- Evaluation metrics.
- Baseline comparisons.
- Benchmark methodology.
- Hardware information.
- Training duration.
- Observed limitations.
- Reproduction instructions.

Generate reports from actual stored experiment results.

Do not fabricate charts or metrics.

Allow users to download reports.

## 53. API playground

Create an integrated developer API playground.

Features:

- Endpoint selection.
- Request method.
- JSON request editor.
- Request configuration.
- Execute request.
- Response status.
- Response duration.
- Formatted JSON response.
- Copy request.
- Copy response.
- Generated cURL examples.
- Generated Python examples.
- Generated JavaScript examples.

Restrict requests to configured ReinforceX API endpoints.

Do not expose unrestricted server-side URL fetching.

## 54. Python SDK and CLI

Create an optional Python SDK.

Example:

```python
from reinforcex import ReinforceXClient

client = ReinforceXClient(
    base_url="http://localhost:8000"
)

experiment = client.experiments.create(
    name="Maze PPO Experiment",
    environment="maze-v1",
    algorithm="ppo",
    config={
        "total_timesteps": 10000,
        "learning_rate": 0.0003,
        "seed": 42
    }
)

job = client.training.start(
    experiment_id=experiment.id
)

result = client.training.wait(job.id)

print(result)
```

Support:

- Environment discovery.
- Experiment creation.
- Training execution.
- Training monitoring.
- Model retrieval.
- Evaluation.
- Benchmarking.
- Report downloads.

Create a CLI with commands such as:

```bash
reinforcex environments list
reinforcex algorithms list
reinforcex train --env maze-v1 --algo q-learning
reinforcex train --env CartPole-v1 --algo ppo
reinforcex jobs list
reinforcex jobs status JOB_ID
reinforcex jobs cancel JOB_ID
reinforcex models list
reinforcex evaluate MODEL_ID
reinforcex benchmark CONFIG_FILE
reinforcex replay EPISODE_ID
reinforcex report EXPERIMENT_ID
```

Only document commands that are implemented and tested.

## 55. Educational tutorials

Create interactive tutorials for:

1. Your first reinforcement learning agent.
2. Understanding states and actions.
3. Training a Q-Learning maze agent.
4. Understanding reward functions.
5. Exploration versus exploitation.
6. Training DQN.
7. Training PPO.
8. Continuous control with SAC.
9. Designing custom environments.
10. Understanding learned policies.
11. Comparing reinforcement learning algorithms.
12. Evaluating trained agents.
13. Reward hacking.
14. Multi-agent reinforcement learning.
15. Reproducible RL research.

Each tutorial should contain:

- Concept explanation.
- Mathematical intuition.
- Interactive demonstration.
- Configuration example.
- Expected qualitative behavior.
- Actual experiment instructions.
- Common mistakes.
- Further reading.

Do not promise specific reward scores or convergence times.

## 56. Prebuilt experiments

Create functional experiment templates.

### Experiment 1 — Maze Navigation

- Custom maze environment.
- Q-Learning.
- Configurable exploration schedule.
- State visitation heatmap.
- Policy visualization.

### Experiment 2 — CartPole Balance

- Gymnasium CartPole.
- PPO.
- CPU-compatible configuration.
- Episode reward monitoring.
- Evaluation replay.

### Experiment 3 — Frozen Lake

- Stochastic environment.
- Q-Learning and SARSA.
- Policy comparison.
- Multiple random seeds.

### Experiment 4 — Autonomous Driving

- Lightweight custom driving environment.
- PPO or SAC depending on action space.
- Sensor visualization.
- Track progress reward.

### Experiment 5 — Snake Intelligence

- Custom Snake environment.
- DQN.
- Replay buffer.
- Score progression.
- Trained agent evaluation.

### Experiment 6 — Robotic Arm

- Lightweight continuous-control environment.
- SAC.
- Target reaching.
- Joint visualization.

### Experiment 7 — Resource Allocation

- Simulated inventory environment.
- Compatible RL algorithm.
- Heuristic baseline.
- Resource utilization analysis.

### Experiment 8 — Cooperative Agents

- Compatible PettingZoo environment.
- Supported multi-agent training method.
- Individual and team rewards.
- Cooperation visualization.

### Experiment 9 — Reward Hacking

- Harmless simulated environment.
- Intentionally misspecified reward.
- Actual learned behavior.
- Revised reward comparison.

### Experiment 10 — Algorithm Benchmark

- Compatible environment.
- Multiple algorithms.
- Multiple seeds.
- Equal evaluation protocol.
- Reproducible comparison report.

Provide lightweight defaults.

Do not automatically run every experiment during installation.

## 57. Security and privacy

Implement:

- Secure input validation.
- Safe configuration parsing.
- Resource limits.
- Safe file uploads.
- Model artifact validation.
- Path traversal prevention.
- SQL injection prevention.
- Configurable CORS.
- Authentication for hosted mode.
- Workspace isolation.
- Authorization.
- Secure artifact access.
- Rate limiting.
- Worker isolation.
- Safe subprocess execution.
- Data retention controls.

Prevent:

- Arbitrary code execution.
- Unsafe checkpoint deserialization.
- Unbounded training jobs.
- Unauthorized filesystem access.
- Cross-workspace data leakage.
- Unauthorized model downloads.
- Resource exhaustion.

Local unauthenticated mode must bind to loopback by default.

Do not expose unrestricted training endpoints publicly.

## 58. Responsible reinforcement learning

Keep ReinforceX focused on educational and research-oriented simulated environments.

Include explanations of:

- Reward misspecification.
- Reward hacking.
- Unsafe exploration.
- Distribution shift.
- Policy brittleness.
- Simulation-to-reality limitations.
- Generalization failures.
- Evaluation uncertainty.
- Computational resource consumption.

Do not provide autonomous deployment into real vehicles, physical robots, financial trading systems or critical infrastructure.

Do not allow trained agents to acquire external resources or expand their permissions.

Do not connect experimental policies to consequential real-world systems by default.

Provide emergency training cancellation and resource controls.

## 59. Repository structure

Create a monorepo similar to:

```text
ReinforceX/
├── frontend/
│   ├── app/
│   ├── components/
│   │   ├── dashboard/
│   │   ├── environments/
│   │   ├── simulation/
│   │   ├── training/
│   │   ├── experiments/
│   │   ├── algorithms/
│   │   ├── rewards/
│   │   ├── policy-inspector/
│   │   ├── replay/
│   │   ├── evaluation/
│   │   ├── benchmarks/
│   │   └── ui/
│   ├── hooks/
│   ├── stores/
│   ├── lib/
│   ├── types/
│   ├── public/
│   └── package.json
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── database/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── workers/
│   │   └── main.py
│   ├── migrations/
│   └── tests/
├── rl_engine/
│   ├── algorithms/
│   │   ├── tabular/
│   │   ├── value_based/
│   │   ├── policy_gradient/
│   │   ├── actor_critic/
│   │   └── multi_agent/
│   ├── policies/
│   ├── networks/
│   ├── training/
│   ├── callbacks/
│   ├── replay_buffers/
│   ├── exploration/
│   ├── rewards/
│   ├── evaluation/
│   ├── benchmarking/
│   ├── optimization/
│   ├── curriculum/
│   ├── imitation/
│   ├── checkpoints/
│   └── tests/
├── environments/
│   ├── maze/
│   ├── gridworld/
│   ├── classic_control/
│   ├── driving/
│   ├── games/
│   ├── robotics/
│   ├── resources/
│   ├── multi_agent/
│   ├── custom/
│   ├── wrappers/
│   └── tests/
├── experiments/
│   ├── templates/
│   ├── configurations/
│   └── notebooks/
├── benchmarks/
├── model_registry/
├── sdk/
│   └── python/
├── cli/
├── scripts/
├── docs/
├── deployment/
├── .github/
│   └── workflows/
├── pyproject.toml
├── docker-compose.yml
├── .env.example
├── .gitignore
├── Makefile
├── README.md
├── CONTRIBUTING.md
├── SECURITY.md
├── CHANGELOG.md
└── LICENSE
```

Use valid installable Python packages.

Adjust the structure when technically necessary.

Do not commit large checkpoints, private datasets or generated training artifacts.

## 60. Testing requirements

Implement comprehensive automated tests.

### Environment tests

- Environment reset.
- Observation space compliance.
- Action space compliance.
- Reward calculations.
- Termination conditions.
- Truncation conditions.
- Deterministic seeding.
- Collision detection.
- Goal detection.
- Environment configuration validation.

Use Gymnasium environment validation tools where appropriate.

Use PettingZoo API tests for compatible multi-agent environments.

### Algorithm tests

- Q-table updates.
- SARSA updates.
- Discounted return calculations.
- Terminal-state handling.
- Action selection.
- Exploration schedules.
- Policy initialization.
- Algorithm compatibility validation.
- Training smoke tests.
- Checkpoint saving.
- Checkpoint loading.

### Training tests

- Job creation.
- Training execution.
- Metric recording.
- Progress updates.
- Cancellation.
- Resource limits.
- Worker failure handling.
- Checkpoint recovery.

### Evaluation tests

- Separate evaluation environments.
- Deterministic evaluation seeds.
- Reward aggregation.
- Success rate calculations.
- Baseline comparisons.
- No policy updates during evaluation.

### Replay tests

- Transition recording.
- Episode reconstruction.
- Timeline navigation.
- Replay integrity.
- Export functionality.

### Security tests

- Invalid configuration rejection.
- Unsafe model import rejection.
- Unauthorized artifact access.
- Path traversal.
- Resource exhaustion prevention.
- Workspace isolation.

### Frontend tests

- Environment selection.
- Algorithm selection.
- Training configuration.
- Live metrics.
- Environment rendering.
- Training controls.
- Experiment comparison.
- Model registry.
- Replay Studio.

### End-to-end testing

Verify:

```text
Select Maze Environment
→ Configure Q-Learning
→ Start Training
→ Record Actual Rewards
→ Update Q-Table
→ Display Learned Policy
→ Save Checkpoint
→ Evaluate Agent
→ Replay Episode
→ Generate Report
```

Also verify at least one Stable-Baselines3 training workflow.

Use small training budgets for automated smoke tests.

Do not require full algorithm convergence in every CI run.

Use separate reproducible experiments for learning performance verification.

## 61. Performance optimization

Implement:

- Headless training.
- Lazy environment loading.
- Configurable rendering frequency.
- Efficient metric collection.
- Bounded replay buffers.
- Optional vectorized environments.
- CPU thread configuration.
- Background training processes.
- Event batching.
- Efficient checkpoint storage.
- Frontend lazy loading.
- Chart downsampling.
- Replay compression where appropriate.

Use vectorized environments only where compatible.

Avoid excessive subprocess creation on limited hardware.

Measure actual:

- Environment steps per second.
- Training timesteps per second.
- Training duration.
- Evaluation duration.
- Rendering frame rate.
- CPU usage where measurable.
- Memory usage where measurable.
- Checkpoint size.

Do not fabricate performance benchmarks.

## 62. Deployment modes

### Mode A — Lightweight local laboratory

Run:

- Next.js frontend.
- FastAPI backend.
- SQLite.
- CPU training workers.
- Lightweight custom environments.
- Gymnasium.
- Stable-Baselines3.

This mode must work without GPU hardware, Redis or PostgreSQL.

### Mode B — Full self-hosted laboratory

Run:

- Next.js.
- FastAPI.
- PostgreSQL.
- Background training workers.
- Optional Redis.
- Experiment storage.
- Advanced environment packages.
- Persistent checkpoint storage.

Use Docker Compose.

### Mode C — Public web demonstration

Deploy the frontend to Vercel or another compatible frontend hosting platform.

Provide a lightweight browser-based demonstration using genuine tabular reinforcement learning where practical.

Deploy Python training workers to compatible persistent compute infrastructure.

Do not assume Vercel supports long-running Python training processes.

Restrict public training budgets and concurrency.

### Mode D — GPU training environment

Support optional compatible GPU workers.

Verify:

- CUDA availability.
- PyTorch compatibility.
- Algorithm compatibility.
- Available GPU memory.

Do not claim GPU acceleration is beneficial for every RL environment or algorithm.

### Mode E — Remote research workers

Optionally support authorized remote training workers.

Implement:

- Job assignment.
- Worker authentication.
- Heartbeats.
- Resource declarations.
- Checkpoint transfer.
- Metric synchronization.
- Job cancellation.

Do not automatically provision paid compute resources.

## 63. DevOps and CI/CD

Create:

- Frontend Dockerfile.
- Backend Dockerfile.
- Training worker Dockerfile.
- Optional GPU Docker configuration.
- Docker Compose.
- Environment variable templates.
- Database migrations.
- Dependency lockfiles.
- Setup scripts.
- System verification scripts.
- GitHub Actions workflows.

Provide commands:

```bash
make setup
make dev
make test
make build
make verify-system
make train-demo
make evaluate-demo
make benchmark-demo
make migrate
make docker-up
make docker-down
make clean
```

Provide equivalent manual commands for systems without Make.

CI should verify:

- Python formatting.
- Python linting.
- Python tests.
- Environment validation.
- Algorithm smoke tests.
- TypeScript checks.
- Frontend tests.
- Frontend build.
- Backend startup.
- Training job cancellation.
- Checkpoint persistence.
- Evaluation calculations.

Do not require GPU hardware in standard CI.

## 64. Documentation

Create a professional GitHub README containing:

- ReinforceX branding.
- Project introduction.
- Problem statement.
- Reinforcement learning concepts.
- Supported algorithms.
- Supported environments.
- System architecture diagram.
- Actual application screenshots.
- Technology stack.
- Installation instructions.
- Hardware requirements.
- First training tutorial.
- Reward Studio tutorial.
- Custom environment tutorial.
- Policy Inspector tutorial.
- Experiment comparison tutorial.
- Model registry tutorial.
- Multi-agent learning tutorial.
- Benchmark methodology.
- API examples.
- SDK examples.
- CLI examples.
- Deployment instructions.
- Troubleshooting.
- Scientific limitations.
- Contribution guidelines.
- Roadmap.
- License.

Create additional documentation:

```text
docs/
├── architecture.md
├── installation.md
├── hardware-requirements.md
├── reinforcement-learning.md
├── algorithms.md
├── q-learning.md
├── sarsa.md
├── dqn.md
├── ppo.md
├── a2c.md
├── sac.md
├── td3.md
├── environments.md
├── custom-environments.md
├── maze-lab.md
├── drive-lab.md
├── robotics-lab.md
├── multi-agent-learning.md
├── reward-engineering.md
├── reward-hacking.md
├── exploration.md
├── training.md
├── evaluation.md
├── policy-inspection.md
├── experience-replay.md
├── model-registry.md
├── benchmarking.md
├── hyperparameter-optimization.md
├── curriculum-learning.md
├── imitation-learning.md
├── reproducibility.md
├── api-reference.md
├── python-sdk.md
├── cli.md
├── deployment.md
├── responsible-ai.md
└── troubleshooting.md
```

Reference official documentation and genuine research publications.

Do not fabricate academic citations.

Use MIT as the default license for original project code.

Document third-party dependency and environment licenses separately.

Project author: Amjad Azward.

## 65. Branding

Project name: ReinforceX

Tagline: Learn. Adapt. Evolve.

Category:

- Artificial Intelligence.
- Reinforcement Learning.
- Deep Learning.
- Intelligent Control.
- Autonomous Learning Systems.
- Scientific Experimentation.

Business model: Free and open source.

Create:

- Original SVG logo.
- Favicon.
- Application icon.
- Open Graph metadata.
- Social sharing preview.
- Consistent visual identity.

Logo inspiration:

- Feedback loops.
- Learning trajectories.
- Neural pathways.
- Evolutionary progression.
- Reward cycles.
- Geometric X-shaped paths.

Use a professional electric lime, teal and dark charcoal identity.

Avoid copying existing AI research organization logos.

## 66. Implementation phases

### Phase 1 — Foundation

- Inspect development environment.
- Verify dependencies.
- Initialize repository.
- Configure frontend.
- Configure backend.
- Configure database.
- Implement environment registry.
- Implement algorithm registry.

### Phase 2 — Classical reinforcement learning

- Implement GridWorld.
- Implement MazeLab.
- Implement Q-Learning.
- Implement SARSA.
- Implement policy visualization.
- Implement reward tracking.
- Verify actual learning behavior.

### Phase 3 — Deep reinforcement learning

- Integrate PyTorch.
- Integrate Stable-Baselines3.
- Implement DQN training.
- Implement PPO training.
- Implement A2C training.
- Implement compatible SAC and TD3 training.
- Implement classic control environments.

### Phase 4 — Training infrastructure

- Implement background workers.
- Implement experiment management.
- Implement training metrics.
- Implement checkpoints.
- Implement cancellation.
- Implement resource limits.
- Implement real-time event streaming.

### Phase 5 — Interactive laboratories

- Implement GameLab.
- Implement DriveLab.
- Implement lightweight RoboLab.
- Implement ResourceLab.
- Implement environment rendering.
- Implement human control mode.

### Phase 6 — Reward and environment engineering

- Implement Reward Studio.
- Implement custom environment builder.
- Implement environment validation.
- Implement reward breakdowns.
- Implement reward hacking demonstrations.

### Phase 7 — Agent intelligence analysis

- Implement Policy Inspector.
- Implement experience replay inspection.
- Implement Replay Studio.
- Implement model registry.
- Implement agent evaluation.
- Implement robustness testing.

### Phase 8 — Advanced reinforcement learning

- Implement compatible multi-agent environments.
- Implement curriculum learning.
- Implement transfer learning.
- Implement optional imitation learning.
- Implement hyperparameter optimization.

### Phase 9 — Research and education

- Implement benchmark laboratory.
- Implement experiment comparison.
- Implement mathematical learning laboratory.
- Implement educational tutorials.
- Implement report generation.
- Implement SDK and CLI.

### Phase 10 — Integration and deployment

- Connect all frontend features to actual backend services.
- Run automated tests.
- Resolve implementation errors.
- Optimize resource consumption.
- Configure Docker.
- Configure CI/CD.
- Complete documentation.
- Capture actual application screenshots.
- Prepare deployment.

Continue through the phases autonomously.

Maintain a working application after every phase.

Create an IMPLEMENTATION_STATUS.md document.

Track every feature as:

- Not started.
- In progress.
- Implemented.
- Tested.
- Blocked.
- Unavailable.

If an optional dependency or hardware capability is unavailable, document the blocker and continue implementing supported functionality.

Do not substitute simulated training metrics.

## 67. Code quality requirements

- Use modular architecture.
- Use meaningful variable names.
- Use Python type annotations.
- Use TypeScript strict mode.
- Use reusable components.
- Use validated configuration schemas.
- Avoid duplicated logic.
- Avoid unnecessary dependencies.
- Avoid excessive comments.
- Handle errors correctly.
- Use deterministic seeds where appropriate.
- Record experiment configurations.
- Enforce resource limits.
- Validate environment compatibility.
- Validate algorithm compatibility.
- Protect model artifacts.
- Avoid hardcoded credentials.
- Avoid fake training results.
- Avoid fake agent actions.
- Avoid fabricated learning curves.
- Avoid fabricated benchmark metrics.
- Avoid nonfunctional buttons.
- Avoid mock APIs in the final application.
- Avoid placeholder core functionality.
- Do not overwrite unrelated existing files.

## 68. Final acceptance criteria

The project is complete when:

- The frontend builds successfully.
- The backend starts successfully.
- The lightweight CPU installation works.
- Environments can be selected and validated.
- Custom environments can be created.
- Q-Learning performs actual learning updates.
- SARSA performs actual learning updates.
- At least one Stable-Baselines3 algorithm completes genuine training.
- DQN is available for compatible environments.
- PPO is available for compatible environments.
- A2C is available for compatible environments.
- SAC and TD3 are available for compatible continuous-control environments.
- Algorithm compatibility is validated.
- Training jobs run in background workers.
- Actual metrics reach the frontend.
- Live environment visualization works.
- Reward configurations affect environment rewards.
- Training cancellation works.
- Resource limits are enforced.
- Model checkpoints can be saved and loaded.
- Trained agents can be evaluated.
- Evaluation uses separate episodes.
- Actual episode replays can be inspected.
- Learned policies can be visualized where supported.
- Experiments can be compared.
- Benchmark results originate from real experiments.
- Reports contain actual training and evaluation results.
- Core automated tests pass.
- Documentation is complete.
- Deployment instructions are accurate.
- No core functionality relies on fabricated results.

Report optional advanced modules separately.

Do not claim successful convergence for an algorithm unless supported by actual evaluation results.

## 69. Final delivery report

After implementation, provide:

1. Completed project summary.
2. Final repository structure.
3. Implemented reinforcement learning algorithms.
4. Algorithm implementation sources.
5. Supported environments.
6. Custom environment verification.
7. Reward Studio verification.
8. Training engine verification.
9. Actual training experiment results.
10. Actual evaluation results.
11. Baseline comparisons.
12. Benchmark results.
13. Policy visualization verification.
14. Experience replay verification.
15. Checkpoint persistence verification.
16. Multi-agent learning verification.
17. Resource management verification.
18. Hardware compatibility status.
19. CPU training verification.
20. GPU training status.
21. Frontend build results.
22. Backend startup results.
23. Automated test results.
24. Local startup commands.
25. Docker deployment instructions.
26. Public hosting instructions.
27. Scientific limitations.
28. Known performance limitations.
29. Unfinished or unverified functionality.
30. Recommended future improvements.

Clearly distinguish implemented, tested, untested and unavailable functionality.

Do not claim guaranteed convergence, universal algorithm superiority, real-world autonomous control readiness or production-grade scientific validation without appropriate evidence.

Start building ReinforceX now.

Create the complete working repository, implement genuine reinforcement learning algorithms and environments, execute available tests, resolve implementation errors and deliver a functional interactive reinforcement learning laboratory rather than returning only an implementation plan.