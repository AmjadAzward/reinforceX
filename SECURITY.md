# Security and research boundaries

Use ReinforceX in one trusted workspace per instance. Keep local servers on loopback. Anyone authorized to use the same API can read models, submit jobs, cancel work and delete runs. See [hosted operation](docs/deployment.md#hosted-operation) before enabling remote access.

- Use a separate operating-system account, workspace directory and database for every deployment. Keep the application and API behind an authenticated gateway. Do not publish raw service ports or TensorBoard.
- Use declarative experiment JSON only. The registry selects known environments and algorithms. Configuration never accepts executable plugins. Model upload is unsupported.
- Protect the whole runs directory from untrusted writers. Re-evaluation checks recorded versions and SHA-256 before loading the server-generated artifact. Changing an artifact and its metadata together can defeat this check. Only restore backups from a trusted source.
- Native SB3 archives can contain serialized Python objects. Never load third-party archives on this server. The educational network loader uses weights-only state dictionaries. Q-tables use NumPy arrays without object deserialization.
- Worker limits reduce accidental overuse. They do not provide a sandbox for arbitrary user code. Avoid exposing data in run names, tags or notes.
- Keep all experiments inside simulation. Reward optimization can encourage unsafe behavior. Apparent success under one seed or dynamics model does not demonstrate suitability for physical control or consequential decision making.

Report problems privately to the repository owner. Include reproduction steps and package versions without tokens, private datasets or model artifacts.
