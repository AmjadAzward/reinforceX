"""Adopt existing experiment indexes and create new installations."""

import sqlalchemy as sa
from alembic import op

revision = "0001"
down_revision = None


def upgrade():
    if not sa.inspect(op.get_bind()).has_table("experiments"):
        op.create_table(
            "experiments",
            sa.Column("id", sa.String(36), primary_key=True),
            sa.Column("record", sa.String(), nullable=False),
        )


def downgrade():
    op.drop_table("experiments")
