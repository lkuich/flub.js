# Security policy

Please report vulnerabilities through GitHub's private security-advisory
feature rather than a public issue.

flub rejects string event handlers and direct `innerHTML`/`outerHTML` props.
Text children use native text nodes. The framework does not sanitize URLs,
CSS, DOM nodes constructed by application code, or values passed through an
explicit `attr:`/`prop:` binding; applications remain responsible for treating
untrusted values appropriately.

Security fixes are provided for the latest stable major and, during the v2
prerelease, the latest published prerelease only.
