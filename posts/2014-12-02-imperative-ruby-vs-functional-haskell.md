---
title: "Imperative programming (Ruby) vs functional (Haskell)"
date: 2014-12-02
tags: [music-theory, ruby, haskell]
summary: "Comparing my Ruby music theory project with composing in Haskell using Euterpea. From the old blog, 2014."
---

> [!NOTE]
> Originally posted on my old Blogger site, Chris in Code, on December 2, 2014. It follows [Learning music theory with Ruby](/posts/learning-music-theory-with-ruby/).

**Imperative programming** is what most programmers are going to be familiar with. The *object oriented* paradigm taught in schools with C++ or Java (or Ruby, in the case of my [GitHub project](https://github.com/chrisbrasington/ruby-music-theory)) is "*imperative*". To give a simple definition to *imperative* in this context, it's programming that describes computation in terms of a *state*. In terms of: this is what the program is currently doing, what it'll do next, what the user interaction is, how it finishes, etc...

*Imperative programming* is algorithmic, cares very much about the order and flow of execution, and uses structures like classes, conditionals, and function calls.

**Functional programming** is very different and can be strange to even veteran programmers. It merely focuses on the desired result.

*Functional programming* is stateless, cares less or not at all about the order of execution (excellent with concurrency), and uses data collections and function calls (including recursion), but nothing *object oriented* like *classes*.

## Why bring this up?

My [Ruby project](https://github.com/chrisbrasington/ruby-music-theory) is *imperative* programming. It has class structures for holding note objects, chords (arrays of notes), and scales. It has various states like inputting notes, outputting MIDI music, and searching for proper scales. Its primary focus has become the analysis of what is being played on a piano in real time. You can record some notes, search through major and minor scales, and see useful music notation displayed on the computer.

My [Haskell project](https://github.com/chrisbrasington/Euterpea-Study), on the other hand, is *functional* programming, as Haskell is a *purely functional* language. The code here represents how to play a song. Its execution is the playback of that melody. Already I have a few files which define chords, melodies, and when and how long to play notes. Its primary focus is on composing music. Evaluate the code as notes and play a song, nothing more.

## Euterpea

After some digging, I found Yale's *[Haskell School of Music](http://haskell.cs.yale.edu/?post_type=publication&p=112)* using *[Euterpea](https://github.com/Euterpea/Euterpea)*. Euterpea is a Haskell library, a language designed for straightforward music composition. You can very easily specify a note by letter value and its duration.

```haskell
c 4 wn
```

This represents the (middle) 4th "C" played for the duration of a whole note.

Euterpea adds useful operators:

- Play notes together with `:=:`
- Play notes in sequence with `:+:`

This allows for the simple creation of melodies, such as this three chord progression...

```haskell
import Euterpea

melody :: Music Pitch
melody = let dMinor = d 4 wn :=: f 4 wn :=: a 4 wn
             gMajor = g 4 wn :=: b 4 wn :=: d 5 wn
             cMajor = c 4 bn :=: e 4 bn :=: g 4 bn
       in dMinor :+: gMajor :+: cMajor

main = play melody
```

The chord dMinor is defined to be three notes played simultaneously for the duration of a whole note. The melody is the progression dMinor then gMajor then cMajor.

## What comes next?

Well, I think for a while, I'll take a break from blogging and focus on working my way through the [*Haskell School of Music*](http://haskell.cs.yale.edu/euterpea/haskell-school-of-music/) coursework. Functional programming is very new to me, and I feel I finally have enough theory knowledge and the tools I need to dive into creating some music. Stay tuned to the [Ruby project](https://github.com/chrisbrasington/ruby-music-theory) for more musical analysis driven programming. Anything that will help me better understand and define music will go there. Or tune into the [Haskell project](https://github.com/chrisbrasington/Euterpea-Study) to see music being written. And a bunch of math homework, if you're into that...
