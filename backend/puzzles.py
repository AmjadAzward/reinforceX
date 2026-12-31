"""Grid navigation with an inventory or moving obstacle encoded in the state."""

import gymnasium as gym
from gymnasium.spaces import Discrete

PUZZLES = ("Key and door", "Moving barrier", "Collect gems")


class Puzzle(gym.Env):
    def __init__(self, c):
        self.c = c
        self.action_space = Discrete(4)
        self.observation_space = Discrete(25 * (2 if c.env == PUZZLES[0] else 4))

    def reset(self, *, seed=None, options=None):
        super().reset(seed=seed)
        self.cell = self.phase = 0
        return 0, {}

    def step(self, action):
        kind = self.c.env
        if self.c.slip and self.np_random.random() < self.c.slip:
            action = self.np_random.integers(4)
        dx, dy = [(0, -1), (1, 0), (0, 1), (-1, 0)][action]
        x, y = self.cell % 5 + dx, self.cell // 5 + dy
        nxt = y * 5 + x
        blocked = not (0 <= x < 5 and 0 <= y < 5)
        if kind == PUZZLES[0] and y == 2:
            blocked = blocked or x != 2 or not self.phase
        if not blocked:
            self.cell = nxt
        item = 0
        danger = False
        ready = True
        if kind == PUZZLES[0] and self.cell == 4 and not self.phase:
            self.phase = 1
            item = 1
        if kind == PUZZLES[1]:
            old = self.phase
            self.phase = (old + 1) % 4
            danger = self.cell in (10 + old, 10 + self.phase)
        if kind == PUZZLES[2]:
            old = self.phase
            if self.cell == 4:
                self.phase |= 1
            if self.cell == 20:
                self.phase |= 2
            item = int(old != self.phase)
            ready = self.phase == 3
        win = self.cell == 24 and ready
        parts = {
            "goal": self.c.goal if win else 0,
            "hazard": self.c.hazard if danger else 0,
            "step": 0 if win or danger else self.c.cost,
            "collision": self.c.collision if blocked else 0,
            "item": item,
        }
        return (
            self.cell + self.phase * 25,
            float(sum(parts.values())),
            win or danger,
            False,
            {"goal": win, "components": parts},
        )
