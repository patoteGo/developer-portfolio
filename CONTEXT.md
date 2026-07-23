# Patricio Gonzalez — Developer Portfolio & Blog

A personal site showcasing selected engineering work and publishing field notes (the "Writing" / blog section).

## Language

**Admin**:
The single authenticated user (you) — the only role that can create and edit Posts and see Drafts. Everyone else is an anonymous visitor who sees only Published Posts.
_Avoid_: user, account ("the author of a post" is fine in prose, but the system role is Admin)

**Post**:
A piece of writing on the site. Every Post has a publication status, exactly one Category, and zero or more Tags.
_Avoid_: article, entry, note (use those only inside body copy, not as a structural term)

**Category**:
A Post's single required bucket — the broad section of writing it belongs to (e.g. AI, Developer Tools). Exactly one per Post.
_Avoid_: section, topic

**Tag**:
A flat, granular label on a Post (e.g. typescript, astro). A Post has zero or more Tags.
_Avoid_: keyword, label

**Published**:
A Post status. A Published Post is visible to everyone — anonymous visitors and the admin alike — and is included in the public site.
_Avoid_: public post, live post

**Draft**:
A Post status. A Draft is visible only to the authenticated admin and is kept out of the public site entirely.
_Avoid_: private, unpublished, hidden
