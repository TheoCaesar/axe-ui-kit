# Putting the docs site online: a beginner's guide

How the site in `apps/docs` gets from this folder to the internet, and how it stays up to date. Checked against the GitHub
docs on 23 December 2026.

The address will be **https://theocaesar.github.io/axe-ui-kit/**.

## Where things stand

| Step                                         | Who    | Status    |
| -------------------------------------------- | ------ | --------- |
| 1. Make the workflow that publishes the site | Claude | Done      |
| 2. Switch on GitHub Pages                    | You    | **To do** |
| 3. Push                                      | You    | **To do** |
| 4. Look at the result                        | You    | **To do** |

Do step 2 before step 3. The other way round, the first run fails. That does no harm, and "If something goes wrong" below says
how to run it again.

## The words you'll meet

- **Hosting**: a computer that is always on and sends your pages to visitors.
- **GitHub Pages**: hosting that comes with a GitHub repo. It is free for public repos, and needs no other account.
- **Static site**: only finished files (HTML, CSS, JavaScript), with no program running on the server. `pnpm docs:build` makes
  them. That is why the hosting can be free.
- **Workflow**: a file that tells GitHub what to do after a push. Ours is
  [.github/workflows/docs.yml](../.github/workflows/docs.yml).
- **Deploy**: putting a new version online.

## 1. The workflow

This is done. On every push to `main` it runs two jobs:

| Job      | What it does                                                                   | Its rights                           |
| -------- | ------------------------------------------------------------------------------ | ------------------------------------ |
| `build`  | Installs, builds the packages and the site, and hands the files to GitHub      | Read the code and the site's address |
| `deploy` | Puts those files online. It is skipped if `build` fails, so the old site stays | Change the site, prove who it is     |

**Why two jobs:** building runs code from hundreds of packages. That job can't change the site. The job that can, runs none
of that code.

**Why the site needs to know its address:** it doesn't live at the start of `theocaesar.github.io`, but in the folder
`/axe-ui-kit/`, after the repo. Each link and file has to start with that folder. The workflow asks GitHub for both parts and
passes them on as `SITE_URL` and `SITE_BASE`, which `apps/docs/astro.config.ts` reads.

## 2. Switch on GitHub Pages

**Why:** a site is public, so GitHub only makes one if the owner of the repo says so. You do this once.

1. Open the repo's [Pages settings](https://github.com/TheoCaesar/axe-ui-kit/settings/pages).
2. Under **Build and deployment**, open the list **Source** and choose **GitHub Actions**. It saves by itself.
3. GitHub may suggest ready-made workflows. Skip them, as ours is already there.

The other choice, "Deploy from a branch", publishes files that are in the repo. Our finished site isn't in the repo, only the
code that makes it.

## 3. Push

```powershell
git push
```

This sends your commits to GitHub, and that starts the workflow. "Release" starts as well. It runs the checks, and only
publishes to npm if there is something to release.

## 4. Look at the result

1. Open the [Actions page](https://github.com/TheoCaesar/axe-ui-kit/actions/workflows/docs.yml) and wait for the green tick
   at "Docs site". Expect a few minutes.
2. Open https://theocaesar.github.io/axe-ui-kit/.
3. Optional: show the address on the front page of the repo. Click the gear next to **About**, tick **Use your GitHub Pages
   website**, and save.

## Updating the site

Push to `main`. That is all. To try a change on your laptop first:

```powershell
pnpm docs:dev
```

To see it exactly as it will be online, folder included, run these one by one:

```powershell
$env:SITE_BASE = "/axe-ui-kit"
```

```powershell
pnpm docs:build
```

```powershell
pnpm --filter @nexa-ui/docs preview
```

Then open http://localhost:4321/axe-ui-kit/. Press Ctrl+C to stop it. The first line only counts in that terminal window, so
close the window afterwards.

**Good to know:** the site follows `main`, and npm follows your releases. A new component is on the site as soon as you push it,
but people can only install it after the release. So release soon after you push something new.

## If something goes wrong

If a run fails, the site that was online stays online. Open the failed run on the
[Actions page](https://github.com/TheoCaesar/axe-ui-kit/actions/workflows/docs.yml), and click the job with the red cross. It
opens at the step that failed.

| What you see                                    | What it means, and what to do                                                                                               |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `Get Pages site failed` at `configure-pages`    | Step 2 wasn't done yet. Do it, then click **Re-run jobs** and **Re-run all jobs**                                           |
| `ERR_PNPM_OUTDATED_LOCKFILE` at `pnpm install`  | A `package.json` changed without the lockfile. Run `pnpm install`, commit `pnpm-lock.yaml` and push                         |
| Red at `pnpm docs:build`                        | There is a mistake in the site or a package. Run `pnpm docs:build` on your laptop: it shows the same error. Fix it and push |
| Red at `deploy`, while `build` is green         | Often a problem at GitHub. Look at [githubstatus.com](https://www.githubstatus.com), wait, then **Re-run all jobs**         |
| Green, but you see the old site                 | Your browser kept the old files. Press Ctrl+F5, or wait ten minutes                                                         |
| Green, but the page is `404`                    | Check the address, with `/axe-ui-kit/` at the end. The very first time, wait ten minutes                                    |
| Pages without colours, or links that go nowhere | The folder is wrong, for example after renaming the repo. Run the workflow again (below)                                    |

**To run it again without a push:** on the [Actions page](https://github.com/TheoCaesar/axe-ui-kit/actions/workflows/docs.yml),
click **Run workflow**, twice.

**To go back to how the site was**, undo the commit that broke it. This adds a new commit that does the opposite, so nothing
gets lost:

```powershell
git revert HEAD
```

```powershell
git push
```

`HEAD` is the last commit. For an older one, use its code from `git log --oneline`.

**To take the site offline:** on the same Actions page, click the three dots and **Disable workflow**. Then, in the
[Pages settings](https://github.com/TheoCaesar/axe-ui-kit/settings/pages), click the three dots next to the address and
**Unpublish site**.

## Limits

GitHub asks to keep a site under 1 GB and under 100 GB of visits a month. Ours is about 4 MB. Pages isn't meant for web shops
or paid online services. Docs are fine.

## Later: your own domain

An address such as `nexa-ui.dev` costs money each year, and is optional. You buy it, fill it in under **Custom domain** in the
Pages settings, and point it at GitHub as described there. The site is then no longer in a folder. The workflow notices that by
itself, at its next run.

If you ever rename the repo, change its name in `docs.yml` too (the line with `if:`), and run the workflow again.

## Read more

- [GitHub: choosing the source of a Pages site](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [GitHub: Pages with your own workflow](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
- [GitHub: limits of Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
- [Astro: deploying to GitHub Pages](https://docs.astro.build/en/guides/deploy/github/)
