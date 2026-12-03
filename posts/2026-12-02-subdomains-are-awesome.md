---
title: "Subdomains - what I learned about hosting public and private apps"
date: 2026-12-02
tags: [docker, caddy, selfhosting, githubpages]
summary: ""
draft: false
---

## Public Apps

I generally knew that domains and subdomains can be linked to repos in github, served by [GitHub Pages](https://docs.github.com/en/pages) such as..

- [chrisincode.com](https://chrisincode.com/) - public, portfolio, github pages
- [blog.chrisincode.com](https://blog.chrisincode.com/) - public, blog, github pages
- [nextfest.chrisincode.com](https://nextfest.chrisincode.com/) - public, gaming journal, github pages

And self-hosted

- [chrisandcodie.com](https://chrisandcodie.com/) - public, self-hosted

## Private Apps

But I didn't realize was how powerfully I could utilize subdomains via `Caddy` for private infrastructure.

![](/images/subdomains-are-awesome/paste-20261202-165430.webp)

Now `notes.home.*` is private because I never let it outside my home.* network. Flatnoes is a container running on port 8080 and in Caddyfile, it looks like

```
     @notes host notes.home.chrisincode.com
     handle @notes {
         reverse_proxy 127.0.0.1:8080
     }
```

For DNS I've resolved to use tailnet split DNS for `home.chrisincode.com` to resolve to my server's internal IP. [Tailscale](https://tailscale.com/docs) VPN also me access to my server and these subdomains privately outside my network. If I was going to be fully self-reliant, I would use wireguard directly over tailscale. 

From this foundation you can really go ham on any container having a nice subdomain url. And not even containers. `plex.home/` is my server but `sunshine.home/` is my gaming PC for [sunshine](https://sunshine.lizardbyte.dev/)/moonlight streaming.

![](/images/subdomains-are-awesome/paste-20261202-170425.webp)
