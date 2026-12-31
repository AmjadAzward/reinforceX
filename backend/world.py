from .puzzles import PUZZLES, Puzzle
from .sim import CONTINUOUS, GAMES, RESOURCES, simulation
from .team import TEAM, METHODS
import gymnasium as gym
from gymnasium import spaces
from pydantic import BaseModel, Field, model_validator, ConfigDict
from typing import Literal

TAB = ("Q-Learning", "SARSA", "Expected SARSA", "Monte Carlo")
PLAN = ("Value iteration", "Policy iteration")
NEURAL = ("REINFORCE", "Double DQN", "Dueling DQN")
TABLE = TAB + PLAN + ("Behavior cloning",)
WORLDS = {
    "GridWorld": list(TAB) + ["DQN", "PPO", "A2C"],
    "FrozenLake-v1": list(TAB) + ["DQN", "PPO", "A2C"],
    "Taxi-v4": list(TAB) + ["DQN", "PPO", "A2C"],
    "Acrobot-v1": ["DQN", "PPO", "A2C"],
    "CliffWalking-v1": list(TAB) + ["DQN", "PPO", "A2C"],
    "CartPole-v1": ["DQN", "PPO", "A2C"],
    "MountainCar-v0": ["DQN", "PPO", "A2C"],
    "Pendulum-v1": ["SAC", "TD3", "PPO", "A2C"],
    "MountainCarContinuous-v0": ["SAC", "TD3", "PPO", "A2C"],
}


for task in PUZZLES:
    WORLDS[task] = list(TAB) + ["DQN", "PPO", "A2C"]
for task in CONTINUOUS:
    WORLDS[task] = ["PPO", "SAC", "TD3", "A2C"]
for task in GAMES + RESOURCES:
    WORLDS[task] = ["DQN", "PPO", "A2C"]
for name, methods in WORLDS.items():
    if "DQN" in methods:
        methods.extend(NEURAL)
    if "TD3" in methods:
        methods.append("DDPG")
    if name in ["GridWorld", "FrozenLake-v1"]:
        methods.extend(PLAN)


WORLDS["GridWorld"].append("Behavior cloning")
WORLDS.update({env: list(METHODS) for env in TEAM})


class Config(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)
    env: str = "GridWorld"
    algo: str = "Q-Learning"
    seed: int = Field(42, ge=0, le=10000000)
    steps: int = Field(5000, ge=1, le=100000)
    lr: float = Field(0.2, gt=0, le=1)
    gamma: float = Field(0.97, ge=0, le=1)
    epsilon: float = Field(0.9, ge=0, le=1)
    width: int = Field(32, ge=4, le=128)
    slip: float = Field(0, ge=0, le=1)
    shaping: float = Field(0, ge=-10, le=10)
    collision: float = Field(0, ge=-100, le=100)
    clip: float = Field(0, ge=0, le=1000)
    scale: float = Field(1, ge=0.01, le=100)
    episodes: int = Field(10, ge=2, le=50)
    tensorboard: bool = False
    noise: float = Field(0, ge=0, le=1)
    demo: list[int] = Field(default_factory=list, max_length=900)
    parent: str | None = Field(
        None, pattern="^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$"
    )
    curriculum: list[str] = Field(default_factory=list, max_length=5)
    threshold: float = Field(0.8, ge=0, le=1)
    horizon: int = Field(200, ge=10, le=900)
    capacity: int = Field(12, ge=2, le=100)
    demand: float = Field(3, ge=0.1, le=50)
    sensors: bool = False
    course: list[float] = Field(default_factory=list, max_length=6)
    obstacle: int = Field(0, ge=0, le=95)
    bend: float = Field(4, ge=0, le=10)
    layers: list[int] = Field(default_factory=list, max_length=4)
    batch: int = Field(32, ge=2, le=256)
    buffer: int = Field(10000, ge=64, le=30000)
    rollout: int = Field(32, ge=2, le=512)
    epochs: int = Field(4, ge=1, le=20)
    ppoClip: float = Field(0.2, ge=0.01, le=0.95)
    gae: float = Field(0.95, ge=0.0, le=1)
    entropy: float = Field(0.0, ge=0.0, le=2)
    vf: float = Field(0.5, ge=0.0, le=5)
    gradNorm: float = Field(0.5, ge=0.01, le=20)
    tau: float = Field(0.005, ge=1e-05, le=1)
    initialSteps: int = Field(32, ge=0, le=10000)
    frequency: int = Field(4, ge=1, le=32)
    gradients: int = Field(1, ge=1, le=8)
    targetInterval: int = Field(1000, ge=1, le=20000)
    epsilonEnd: float = Field(0.05, ge=0.0, le=1)
    exploreFraction: float = Field(0.1, ge=0.0001, le=1)
    sacEntropy: float = Field(0.0, ge=0.0, le=10)
    targetEntropy: float = Field(0.0, ge=-100.0, le=0.0)
    activation: Literal["ReLU", "Tanh", "ELU"] = "ReLU"
    goal: float = Field(10, ge=-100, le=100)
    cost: float = Field(-0.05, ge=-10, le=10)
    hazard: float = Field(-5, ge=-100, le=100)
    layout: str = Field(
        "S.......\n.###..#.\n...#..#.\n.X...##.\n.###....\n...#.X#.\n.#....#.\n......#G",
        max_length=420,
    )

    @model_validator(mode="after")
    def validate_world(self):
        if self.course and (
            len(self.course) != 6 or any(abs(t) > 10 for t in self.course)
        ):
            raise ValueError("Use six control points between -10 and 10")
        if self.algo not in WORLDS.get(self.env, []):
            raise ValueError("Incompatible environment and algorithm")
        if self.batch > self.buffer or any(w < 2 or w > 256 for w in self.layers):
            raise ValueError("Invalid network or buffer size")
        if self.algo == "PPO" and self.rollout % self.batch:
            raise ValueError("PPO batch size must divide rollout length")
        if self.algo == "DQN" and self.epsilonEnd > self.epsilon:
            raise ValueError("Final epsilon must not exceed initial epsilon")
        if self.algo in PLAN and self.gamma == 1:
            raise ValueError("Planning requires a discount below one")
        if self.algo == "Behavior cloning" and (
            not self.demo
            or len(self.demo) > self.horizon
            or any(not 0 <= a < 4 for a in self.demo)
        ):
            raise ValueError("Record a grid demonstration first")
        if self.parent and self.algo in PLAN + ("Behavior cloning",):
            raise ValueError("Select a trainable method for transfer")
        if self.curriculum:
            if self.env != "GridWorld" or self.algo not in TAB:
                raise ValueError("Curricula require tabular GridWorld")
            for stage in self.curriculum:
                other = Config(layout=stage)
                if len(stage.splitlines()) != len(self.layout.splitlines()) or len(
                    stage.splitlines()[0]
                ) != len(self.layout.splitlines()[0]):
                    raise ValueError("Stage dimensions differ")
        rows = self.layout.splitlines()
        if (
            not 2 <= len(rows) <= 20
            or not 2 <= len(rows[0]) <= 20
            or any(len(r) != len(rows[0]) for r in rows)
            or set(self.layout) - set("SGX.#\n")
            or self.layout.count("S") != 1
            or "G" not in self.layout
        ):
            raise ValueError(
                "Use a rectangular grid with one start and at least one goal"
            )
        todo = [divmod(self.layout.replace("\n", "").index("S"), len(rows[0]))]
        seen = set(todo)
        for y, x in todo:
            if rows[y][x] == "G":
                return self
            for i, j in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if (
                    0 <= i < len(rows)
                    and 0 <= j < len(rows[0])
                    and rows[i][j] not in "#X"
                    and (i, j) not in seen
                ):
                    seen.add((i, j))
                    todo.append((i, j))
        raise ValueError("Goal is unreachable")


class Grid(gym.Env):
    def __init__(self, c):
        self.c = c
        self.tiles = c.layout.replace("\n", "")
        self.w = len(c.layout.splitlines()[0])
        goals = [divmod(i, self.w) for i, t in enumerate(self.tiles) if t == "G"]
        self.distance = [
            min(abs(i // self.w - y) + abs(i % self.w - x) for y, x in goals)
            for i in range(len(self.tiles))
        ]
        self.observation_space = spaces.Discrete(len(self.tiles))
        self.action_space = spaces.Discrete(4)

    def reset(self, *, seed=None, options=None):
        super().reset(seed=seed)
        self.s = self.tiles.index("S")
        return self.s, {}

    def step(self, a):
        if self.c.slip and self.np_random.random() < self.c.slip:
            a = int(self.np_random.integers(4))
        return self.move(a)

    def move(self, a):
        prev = self.s
        y, x = divmod(self.s, self.w)
        dy, dx = [(-1, 0), (0, 1), (1, 0), (0, -1)][a]
        n = self.s + dy * self.w + dx
        if 0 <= x + dx < self.w and 0 <= n < len(self.tiles) and self.tiles[n] != "#":
            self.s = n
        t = self.tiles[self.s]

        ny, nx = divmod(self.s, self.w)
        terminal = t in "GX"
        delta = self.distance[prev] - (
            0 if terminal else self.c.gamma * self.distance[self.s]
        )
        components = {
            "goal": self.c.goal if t == "G" else 0,
            "hazard": self.c.hazard if t == "X" else 0,
            "step": 0 if terminal else self.c.cost,
            "collision": self.c.collision if (ny, nx) == (y, x) else 0,
            "potential": self.c.shaping * delta,
        }
        raw = sum(components.values())
        scaled = raw / self.c.scale
        reward = max(-self.c.clip, min(self.c.clip, scaled)) if self.c.clip else scaled
        components["rescaling"] = reward - raw
        return (
            self.s,
            reward,
            t in "GX",
            False,
            {"components": components, "goal": t == "G"},
        )


def shortest(c):
    grid = Grid(c)
    start, _ = grid.reset()
    paths = {start: [start]}
    todo = [start]
    for current in todo:
        for a in range(4):
            grid.s = current
            n, _, end, _, info = grid.move(a)
            if info["goal"]:
                return paths[current] + [n]
            if not end and n not in paths:
                paths[n] = paths[current] + [n]
                todo.append(n)
    return []


def make(c):
    if c.env in PUZZLES:
        return gym.wrappers.TimeLimit(Puzzle(c), c.horizon)
    if c.env == "CliffWalking-v1":
        return gym.make(c.env, max_episode_steps=c.horizon)
    if c.env in CONTINUOUS + GAMES + RESOURCES:
        return simulation(c)
    return (
        gym.wrappers.TimeLimit(Grid(c), c.horizon)
        if c.env == "GridWorld"
        else gym.make(c.env)
    )
