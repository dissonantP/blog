# Obscure Page blog

Live at https://dissonantp.github.io/blog/ (obscure.page/blog redirects here). Jekyll, built by GitHub Pages on every push to `main`.

Add a post: commit `_posts/YYYY-MM-DD-title.md` (front matter: `layout: post`, `title: ...`) via GitHub's web editor or git. Style follows obscure.page's DESIGN.md.

`_editor/` is the Meatspace "blog" space's post editor (a Meatspace Site); Jekyll does not publish it.

The blog space's agent saves ideas it is sent in chat as unpublished posts (`published: false`) in `_posts/`. The repo is public, so Deploy (`_editor/deploy.sh`, a Meatspace Site command listed in `_editor/commands.json`) does not stage unpublished posts the last commit doesn't have yet.

The phone app (installable, its own address) is the `blog` app of the Pi's apps host (`services-directory/AppsHost/apps/blog`): a thin page that frames `_editor/index.html` (the posts list and editor with this space's Meatspace chat docked under it) at Meatspace's address.
