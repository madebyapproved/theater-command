"""Compile the real lookup methods with controlled providers and no game files."""
from pathlib import Path
import subprocess
import tempfile

engine = Path(__file__).resolve().parents[2] / "GeneralsMD/Code/GameEngine"
source = (engine / "Source/Common/System/FileSystem.cpp").read_text()


def method(name):
    start = source.index("FileSystem::" + name + "(")
    return source[source.rindex("\n", 0, start):source.index("\n}", start) + 2]


fixture = r"""
#include "Common/StartupFileTrace.h"
#include <cassert>
#include <string>
#include <set>
#define USE_PERF_TIMER(name)
using Char = char;
using Int = int;
using Bool = bool;
using FilenameList = std::set<std::string>;
struct AsciiString : std::string {
    using std::string::string;
    const char *str() const { return c_str(); }
};
struct File { enum { READ = 1 }; };
struct Provider {
    File *result;
    int calls;
    const char *entry;
    File *openFile(const char *, int = 0) { ++calls; return result; }
    void getFileListInDirectory(AsciiString, AsciiString, AsciiString, FilenameList &out, bool) {
        out.insert(entry);
    }
};
Provider local{nullptr,0,"a"}, archive{nullptr,0,"b"};
auto TheLocalFileSystem = &local;
auto TheArchiveFileSystem = &archive;
struct FileSystem {
    File *openFile(const Char *, Int);
    void getFileListInDirectory(const AsciiString &, const AsciiString &, FilenameList &, Bool) const;
};
""" + method("openFile") + method("getFileListInDirectory") + r"""
int main() {
    FileSystem fs;
    File item;
    {
#ifdef TC_TRACE_STARTUP_FILES
        StartupFileTrace::Scope scope(2);
#endif
        local.result = &item;
        assert(fs.openFile("Data\\INI\\GameData.ini",1) == &item && archive.calls == 0);
        local.result = nullptr;
        archive.result = &item;
        assert(fs.openFile("Art/Example.w3d",1) == &item && archive.calls == 1);
        archive.result = nullptr;
        assert(!fs.openFile("Window/Menu.wnd",1));
        assert(!fs.openFile("/Users/private/file",1));
        assert(!fs.openFile("Data/../private",1));
        assert(!fs.openFile("Data/write.ini",2));
        FilenameList files{"a"};
        fs.getFileListInDirectory("Data/INI/Object", "*.ini", files, true);
        assert(files.size() == 2);
    }
    assert(!fs.openFile("Data/after.ini",1));
}
"""
expected = """TC_BOOT 2 read local 1 data/ini/gamedata.ini
TC_BOOT 2 read archive 1 art/example.w3d
TC_BOOT 2 read miss 0 window/menu.wnd
TC_BOOT 2 read miss 0 <redacted>
TC_BOOT 2 read miss 0 <redacted>
TC_BOOT 2 list local 0 data/ini/object
TC_BOOT 2 list archive 1 data/ini/object
""".replace(" ", "\t")
with tempfile.TemporaryDirectory() as folder:
    exe = Path(folder) / "trace"
    for enabled in (False, True):
        flags = ["-DTC_TRACE_STARTUP_FILES=1"] if enabled else []
        subprocess.run(["c++", "-std=c++17", "-I", engine / "Include", *flags,
                        "-x", "c++", "-", "-o", exe], input=fixture, text=True, check=True)
        result = subprocess.run([exe], capture_output=True, text=True, check=True)
        assert result.stderr == (expected if enabled else ""), result.stderr
        print("Trace", "enabled" if enabled else "disabled", "passed")
