"""Synthetic teaching tasks. Units are arbitrary."""

from math import cos, hypot, pi, sin

import gymnasium as gym
import numpy as np
from gymnasium import spaces

CONTINUOUS = ("DriveLab", "Reach arm", "Push arm")
RESOURCES = ("Inventory", "Queue", "Battery", "Traffic")
GAMES = ("Snake", "Volley", "Brick field", "Glider", "Treasure", "Dodge", "Platforms")


class Sim(gym.Env):
    def __init__(self, c):
        self.c = c
        self.name = c.env
        self.action_space = (
            spaces.Box(-1, 1, (2,), dtype=np.float32)
            if self.name in CONTINUOUS
            else spaces.Discrete(5)
        )
        self.observation_space = spaces.Box(-1000, 1000, (16,), dtype=np.float32)

    def observe(self):
        return np.array(self.s + [0] * (16 - len(self.s)), dtype=np.float32)

    def reset(self, *, seed=None, options=None):
        super().reset(seed=seed)
        self.t = 0
        self.init()
        return self.observe(), {}

    def step(self, a):
        self.t += 1
        r, done = self.advance(a)
        return (
            self.observe(),
            float(r),
            bool(done),
            self.t >= self.c.horizon and not done,
            {},
        )


class Drive(Sim):
    def center(self, y):
        if self.c.course:
            pos = min(5, max(0, y / 20))
            segment = min(4, int(pos))
            left, right = self.c.course[segment : segment + 2]
            return left + (pos - segment) * (right - left)
        return self.c.bend * sin(y * 0.12 + self.phase)

    def blocked(self, x, y):
        return abs(x - self.center(y)) > 3 or bool(
            self.c.obstacle
            and hypot(x - self.center(self.c.obstacle), y - self.c.obstacle) <= 1.05
        )

    def observe(self):
        if self.c.sensors:
            x, y, v, h, *_ = self.s
            self.s = self.s[:8]
            for angle in (-0.7, 0, 0.7):
                a = h + angle
                distance = next(
                    (
                        i / 2
                        for i in range(1, 31)
                        if self.blocked(x + i * sin(a) / 2, y + i * cos(a) / 2)
                    ),
                    15.0,
                )
                self.s.append(distance)
        return super().observe()

    def step(self, a):
        state, r, done, limit, _ = super().step(a)
        return (
            state,
            r,
            done,
            limit,
            {
                "components": self.parts,
                "collision": self.crash,
                "goal": done and not self.crash,
            },
        )

    def init(self):
        self.phase = self.np_random.uniform(-pi, pi)
        self.s = [
            self.center(0),
            0.0,
            0.0,
            0.0,
            self.phase,
            self.c.bend,
            0.0,
            self.center(5),
        ]

    def advance(self, a):
        x, y, v, h, phase, bend, *_ = self.s
        steering, gas = map(float, a)
        v = max(0, min(2, v * 0.98 + gas * 0.2))
        h = max(-1.2, min(1.2, h + 0.18 * steering))
        x += v * sin(h)
        progress = v * cos(h)
        old = int(y // 20)
        y += progress
        offset = x - self.center(y)
        self.s = [x, y, v, h, phase, bend, offset, self.center(y + 5)]
        self.crash = self.blocked(x, y)
        self.parts = {
            "progress": progress,
            "steering": -0.02 * abs(steering),
            "time": self.c.cost,
            "collision": self.c.hazard if self.crash else 0.0,
            "finish": self.c.goal if y >= 100 and not self.crash else 0.0,
            "checkpoint": float(y // 20 > old and y < 100 and not self.crash),
        }
        return sum(self.parts.values()), self.crash or y >= 100


class Arm(Sim):
    def init(self):
        self.s = [0.0, 0.0, 2.0, 0.0, *self.np_random.uniform(-1.3, 1.3, 2), 1.5, 0.1]

    def advance(self, a):
        u, v, x, y, g, h, b, d = self.s
        push = self.name == "Push arm"

        def distance():
            return hypot(g - (b if push else x), h - (d if push else y))

        before = distance()
        u += 0.18 * float(a[0])
        v += 0.18 * float(a[1])
        nx, ny = cos(u) + cos(u + v), sin(u) + sin(u + v)
        if push and hypot(b - nx, d - ny) < 0.28:
            b += nx - x
            d += ny - y
        x, y = nx, ny
        self.s = [u, v, x, y, g, h, b, d]
        hit = distance() < 0.2
        return before - distance() + self.c.cost + (self.c.goal if hit else 0), hit


class Resource(Sim):
    def init(self):
        self.s = [self.c.capacity // 2, 0, 0, self.c.capacity, 0]

    def advance(self, a):
        level, other, _, cap, _ = self.s
        demand = min(cap, int(self.np_random.poisson(self.c.demand)))
        qty = round(int(a) * cap / 4)
        if self.name == "Inventory":
            stock = min(level + qty, cap)
            sold = min(stock, demand)
            level = stock - sold
            reward = 2 * sold - 0.6 * qty - 0.1 * level - 2 * (demand - sold)
        elif self.name == "Traffic":
            level = max(0, level + demand - qty)
            other = max(
                0, other + int(self.np_random.poisson(self.c.demand)) - (cap - qty)
            )
            reward = -level - other
        elif self.name == "Battery":
            price = 1 + 0.6 * sin(self.t / 5)
            change = (
                min(qty - cap // 2, cap - level)
                if qty >= cap // 2
                else max(-level, qty - cap // 2, -demand)
            )
            level += change
            reward = -price * (demand + change)
        else:
            level = max(0, level + demand - qty)
            reward = -level - 0.3 * qty
        self.s = [min(cap, level), min(cap, other), demand, cap, self.t]
        return reward, False


class Arcade(Sim):
    """A 10 by 10 field. Actions are up, right, down, left and wait."""

    def init(self):
        self.s = [4, 8, 5, 2, 1, 1, 4, 0, 0]
        if self.name == "Snake":
            self.s = [4, 8, 5, 2, 1, 0, 3, 8, 2, 8]
        if self.name == "Glider":
            self.s = [1, 5, 9, 4, 0, 0]
        if self.name == "Platforms":
            self.s = [0, 9, 9, 5, 0, 0]
        if self.name == "Brick field":
            self.s[7] = 31

    def advance(self, a):
        x, y, b, d, u, v, *extra = self.s
        dx, dy = [(0, -1), (1, 0), (0, 1), (-1, 0), (0, 0)][a]
        name = self.name
        r = self.c.cost
        won = lost = False
        if name in ("Brick field", "Volley"):
            pad, mask, _ = extra
            x = min(8, max(1, x + dx))
            if not 0 <= b + u <= 9:
                u = -u
            b += u
            d += v
            if d == 8 and v > 0:
                lost = abs(b - x) > 1
                if not lost:
                    v = -1
                    r += 1
            if d == 0:
                v = 1
                if name == "Volley":
                    won = abs(b - pad) > 1
            if name == "Volley" and self.t % 2 == 0:
                pad += int(np.sign(b - pad))
            if name == "Brick field" and d == 1 and v < 0 and mask & (1 << (b // 2)):
                mask -= 1 << (b // 2)
                v = 1
                r += 1
                won = mask == 0
            extra = [pad, mask, 0]
        elif name == "Snake":
            if (dx or dy) and (dx, dy) != (-u, -v):
                u, v = dx, dy
            old = [x, y] + extra
            x += u
            y += v
            ate = (x, y) == (b, d)
            extra = old if ate else old[:-2]
            body = list(zip(extra[::2], extra[1::2]))
            lost = (x, y) in body or not (0 <= x <= 9 and 0 <= y <= 9)
            if ate:
                r += 1
                won = len(extra) >= 10
                choices = [
                    (i, j)
                    for i in range(10)
                    for j in range(10)
                    if (i, j) not in body + [(x, y)]
                ]
                b, d = choices[self.np_random.integers(len(choices))]
        elif name == "Glider":
            v = -1.4 if a == 0 else v + 0.35
            y += v
            b -= 1
            lost = not 0 <= y <= 9 or (b == 1 and abs(y - d) > 1.5)
            if b == 0:
                b = 9
                d = int(self.np_random.integers(2, 8))
                r += 1
        elif name == "Dodge":
            x = min(9, max(0, x + dx))
            d += 1
            lost = d == y and b == x
            if d >= 9:
                b = int(self.np_random.integers(10))
                d = 0
                r += 1
        elif name == "Platforms":
            x = min(9, max(0, x + dx))
            floor = 9 - 2 * (x // 4)
            v = -2 if a == 0 and y == 9 - 2 * (self.s[0] // 4) else v + 0.5
            if y > floor and v >= 0:
                x = self.s[0]
                floor = 9 - 2 * (x // 4)
            y = min(y + v, floor)
            won = x == 9 and y == 5
        else:
            x = min(9, max(0, x + dx))
            y = min(9, max(0, y + dy))
            won = (x, y) == (b, d)
            lost = x == 4 and 2 <= y <= 6
        self.s = [x, y, b, d, u, v, *extra]
        return r + (self.c.goal if won else self.c.hazard if lost else 0), won or lost


def simulation(c):
    cls = (
        Drive
        if c.env == "DriveLab"
        else Arm
        if c.env in CONTINUOUS
        else Resource
        if c.env in RESOURCES
        else Arcade
    )
    return cls(c)
