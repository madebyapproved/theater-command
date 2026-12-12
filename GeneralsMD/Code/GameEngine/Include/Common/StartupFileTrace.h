// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#ifdef TC_TRACE_STARTUP_FILES
#include <initializer_list>
#include <stdio.h>
#include <string.h>

namespace StartupFileTrace {
inline thread_local int phase = -1;

// One scope per engine initialization turn. Also restores state on exceptions.
struct Scope {
    int previous;
    explicit Scope(int step) : previous(phase) { phase = step; }
    ~Scope() { phase = previous; }
};

inline const char *virtualPath(const char *path, char (&out)[256])
{
    if (!path || !*path) return "<root>";
    size_t n = 0;
    for (; *path; ++path) {
        if (n >= sizeof(out) - 1) return "<redacted>";
        char c = *path == '\\' ? '/' : *path;
        if (c >= 'A' && c <= 'Z') c += 'a' - 'A';
        if (!((c >= 'a' && c <= 'z') || (c >= '0' && c <= '9') ||
              c == '/' || c == '.' || c == '_' || c == '-' || c == ' '))
            return "<redacted>";
        out[n++] = c;
    }
    out[n] = 0;
    if (strstr(out, "..") || strstr(out, "//")) return "<redacted>";
    for (const char *root : {"data/", "art/", "maps/", "window/"})
        if (strncmp(out, root, strlen(root)) == 0) return out;
    return "<redacted>";
}

inline void record(const char *operation, const char *provider, const char *path, size_t count)
{
    if (phase < 0) return;
    char normalized[256];
    fprintf(stderr, "TC_BOOT\t%d\t%s\t%s\t%zu\t%s\n",
            phase, operation, provider, count, virtualPath(path, normalized));
}
}
#endif
