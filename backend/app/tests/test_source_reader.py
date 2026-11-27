import git
import pytest

from app.core.config import settings
from app.utils.github_parser import MAX_FILE_SIZE_BYTES
from app.utils.source_reader import read_source_file


@pytest.fixture
def snapshot(tmp_path, monkeypatch):
    repository_id = "test-repository"
    repo_path = tmp_path / repository_id

    repo = git.Repo.init(repo_path)

    with repo.config_writer() as config:
        config.set_value("user", "name", "Test User")
        config.set_value("user", "email", "test@example.com")

    source = repo_path / "main.py"
    source.write_text('print("Hello CodeLens")\n')

    large_file = repo_path / "large.py"
    large_file.write_bytes(b"x" * (MAX_FILE_SIZE_BYTES + 1))

    symlink = repo_path / "link.py"
    symlink.symlink_to("main.py")

    repo.index.add(["main.py", "large.py", "link.py"])
    commit = repo.index.commit("Initial commit")

    monkeypatch.setattr(
        settings, "GITHUB_CLONE_DIR", str(tmp_path)
    )

    return repository_id, commit.hexsha, repo_path


def test_read_exact_source(snapshot):
    repo_id, sha, _ = snapshot

    result = read_source_file(repo_id, sha, "main.py")

    assert result == 'print("Hello CodeLens")\n'


def test_reads_commit_not_working_tree(snapshot):
    repo_id, sha, repo_path = snapshot

    (repo_path / "main.py").write_text("modified content")

    result = read_source_file(repo_id, sha, "main.py")

    assert result == 'print("Hello CodeLens")\n'


@pytest.mark.parametrize(
    "file_path",
    [
        "../secret.py",
        "/etc/secret.py",
        "folder/../../secret.py",
        "folder\\secret.py",
        "image.png",
        "program.exe",
    ],
)
def test_invalid_file_paths(snapshot, file_path):
    repo_id, sha, _ = snapshot

    with pytest.raises(ValueError, match="Invalid source file path"):
        read_source_file(repo_id, sha, file_path)


def test_invalid_commit_sha(snapshot):
    repo_id, _, _ = snapshot

    with pytest.raises(ValueError, match="Invalid commit SHA"):
        read_source_file(repo_id, "invalid-sha", "main.py")


def test_missing_commit(snapshot):
    repo_id, _, _ = snapshot

    with pytest.raises(FileNotFoundError):
        read_source_file(repo_id, "a" * 40, "main.py")


def test_missing_repository(snapshot):
    _, sha, _ = snapshot

    with pytest.raises(FileNotFoundError):
        read_source_file("missing-repository", sha, "main.py")


def test_missing_file(snapshot):
    repo_id, sha, _ = snapshot

    with pytest.raises(FileNotFoundError):
        read_source_file(repo_id, sha, "missing.py")


def test_oversized_file(snapshot):
    repo_id, sha, _ = snapshot

    with pytest.raises(ValueError, match="maximum size"):
        read_source_file(repo_id, sha, "large.py")


def test_symbolic_link_rejected(snapshot):
    repo_id, sha, _ = snapshot

    with pytest.raises(ValueError, match="Not a supported source file"):
        read_source_file(repo_id, sha, "link.py")
