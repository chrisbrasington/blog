---
title: "Learning music theory with Ruby"
date: 2014-10-28
tags: [music-theory, ruby, midi]
preview_image: /images/learning-music-theory-with-ruby/yamaha-mx49-synthesizer.webp
thumbnail: /images/learning-music-theory-with-ruby/yamaha-mx49-synthesizer.webp
summary: "Reading MIDI from a keyboard in Ruby, naming notes, walking the circle of fifths and building minor scales. A 2014 series from the old blog."
scratch_note: "got to do.. got to do with it?"
---

> [!NOTE]
> These were nine short posts on my old Blogger site, Chris in Code, written between October 20 and 28, 2014. They're combined here. Each section keeps its original date. Code and program output are as posted. The code is on GitHub: [ruby-music-theory](https://github.com/chrisbrasington/ruby-music-theory).

## Hello, World!

*Originally posted October 20, 2014*

### Why study music theory?

When I was ten-ish, I was given a plastic 44-key Casio piano. At some point, I took intro lessons to piano, but I didn't keep at it. I absorbed then promptly forgot formal music notation when playing trumpet in grades 5 through 8. Despite this, that little keyboard always stuck around. I never took a formal approach to playing piano. I just messed around.

One day growing up, a friend played a chord with his left hand and a melody with his right. It was something he made and I noticed when he hit a note, it sounded *good*. Even though it wasn't spoken, he knew just enough about the piano to know which keys would also sound *good* given what he had already made. Ever since then I've been making melodies at the piano. Still, I never really understood why some keys sounded *good* and some keys didn't *fit* and sounded *bad*.

In college, I made many friends and in particular one who constantly played great guitar. After, I met a friend who had studied music theory. Even then, I didn't feel a need to study or learn about music, I just played piano. My craft became doing without thought, *or well*, without English phrases. Eventually I hit a language barrier with other people.

![Cartoon of a pianist scratching his head at a grand piano with a sign reading "Press any key to continue"](/images/learning-music-theory-with-ruby/cartoon-of-a-pianist-scratching-his-head-at-a-grand-piano-wi.webp)

I knew what I was doing, but I wasn't able to communicate it to others. I knew that when creating music, I had a direction I wanted to take it. I had a flow. I had a progression. I had tones or notes or whatever. I had songs which sounded upbeat and joyous, as well as downtrodden and solemn, but I had no idea *why*. Rhythm, chords, scales, progressions, minor chords? Yeah I'd heard of it, but did I *get* it?

How come the musical thoughts in my head were cumbersome to find on the piano? Why was it such a clumsy effort to translate a humming tune to the correctly pitched keys on the piano? What about guitar? Despite having all the same notes, guitar was a bizarre landscape I had no hope translating to.

So I chose to study music theory because I wanted to better understand what I was doing when I created music. I wanted to be able to communicate ideas to others. I wanted to easily translate a humming tune in my head to a piano without the hunt-and-peck drudgery for notes. I wanted to hear a friend play guitar and know what I could play on piano to complement them... on the fly. And I wanted to produce a piano album.

### What's ~~love~~ ruby got to do with it?

I'm a programmer at heart, I graduated with a computer science degree. Other programmers will understand, a degree changes your approach to tackling new concepts. It's most natural for me to approach this with writing code.

Seemingly unrelated, I work on AutoCAD Architecture software. I say this because am I an architect? Nope. Am I a structural engineer? Nope. How do I work such a job? I'm a programmer driven to learn a bit about everything. Unfamiliar things are interesting, not scary. If I approach such things with the acknowledgement that I'm starting potentially on a blank slate... that's a lot of canvas space to paint something beautiful. You may approach things with acrylics or pen and paper, but I approach things with code and mathematics.

Plus, I've never programmed in Ruby. Why not?

### What are you studying?

[Music Theory For Dummies](https://www.goodreads.com/book/show/212370.Music_Theory_for_Dummies), to be honest. Seems appropriate to start at the beginning. A few chapters in, sometimes it seems basic, but it's done well to organize concepts for me. It's vocabulary and ideas that I need after all.

### What are you programming?

My piano of course. Technically, I have a little MIDI controller, an [Akai MPK mini](http://www.akaipro.com/product/mpk-mini-mkii).

![Akai MPK mini MIDI controller](/images/learning-music-theory-with-ruby/akai-mpk-mini-midi-controller.webp)

It doesn't make any noise by itself, it's basically just a keyboard input device for software.

The goal is to explore music theory by means of programming. Maybe I'll become a better musician. Maybe I'll know what I'm talking about a bit more. Whatever comes, it's exploratory.

### Any goals for your program?

My program already tells me which notes I'm hitting. :) I'd like to have it recording chords so I can use them as a base line for creating new chords, a progression... or maybe even detection of expanding information like "what other notes would sound good here?" (what possible scale do these notes fit in). Things like that.

### Any goals for your music?

I've been slowly working on a piano album since November of 2013. I'm proud of it, yet I certainly feel I need to learn some more theory to explore new roads of composition.

### Where's your code project?

<https://github.com/chrisbrasington/ruby-music-theory>

### What's your take on the reader of this blog?

Well... I am going to be throwing around code snippets, so I do think it'll be interesting to programmers. To non-programmers, it could go over heads. Maybe it'll be interesting to see what happens behind the scenes to crafting music. I probably do assume a certain technical prowess with coding languages, but I'm completely new to Ruby as a language and music theory... as a language, so hopefully it'll come out more plain English. Though it may be more mathematics.

### What do you enjoy playing?

I traded in my first keyboard and got an 88-weighted-key piano, a Casio Privia [PX-130](http://www.casio.com/products/archive/Digital_Pianos_&_Keyboards/Privia_Digital_Pianos/PX-130/). I also have a synthesizer, a Yamaha [MX-49](http://usa.yamaha.com/products/music-production/synthesizers/mx/mx49/), which has an absurd number of voices and arpeggios. A relatively cheap Yamaha [bass guitar](http://usa.yamaha.com/products/musical-instruments/guitars-basses/el-basses/trbx/?mode=series) and a Gibson acoustic. My own melodies on piano and the bass guitar are my favorite things to fool around with.

## Ruby installation

*Originally posted October 21, 2014*

**Ruby.** I installed [RVM](http://rvm.io/rvm/install) on both a Windows and Linux machine. I needed at least Ruby 1.9.2.

**UniMIDI.** With some research, I came across the code project [UniMIDI](https://github.com/arirusso/unimidi). I didn't want to reinvent the wheel... necessarily. MIDI was standardized in the 80s. This is a great project to handle a lot of the grunt work behind MIDI messaging for me.

**RubyMine.** JetBrains makes some fantastic IDEs and I'd recommend [RubyMine](https://www.jetbrains.com/ruby/) for Ruby development. [Sublime](http://www.sublimetext.com/) is great as just a text editor.

## Input MIDI (basic)

*Originally posted October 21, 2014*

Let's get the raw MIDI input. Expanding upon this [UniMIDI blog post](http://tx81z.blogspot.com/2011/06/unimidi-platform-independent-realtime.html).

```ruby
require 'unimidi'
midi = UniMIDI::Input.gets
midi.open do |input|
  loop do
    puts input.gets
  end
end
```

Output:

```text
Select a MIDI input...
0) MPK mini
> 0
{:data=>[144, 48, 69], :timestamp=>881}
{:data=>[128, 48, 127], :timestamp=>956}
```

Alright, first we get a device selection, which I only have one option for. Next, we loop forever getting the input and printing it back out. I pressed a "C" key on the keyboard and I got two objects of some sort.

**data** contains **status**, **key number**, **velocity** in that order. This is where the [MIDI status code chart](http://www.midi.org/techspecs/midimessages.php) becomes a necessity. According to the chart, 144 means note on (down) and 128 means note release (up). 48 means out of 0-120 possible keys on a piano, I hit the 48th one. This makes more sense when you look at a full scale piano, that's a C in the middle. The 3rd "C" to be exact. The MIDI controller has an octave up and down button. If I press it down, that key will become 36-12 = 24, or the 2nd "C". Why subtract twelve, I thought you said octave... 8 notes? Well when you include sharps/flats, there's 12 notes there. Every single note (black and white) between "C" and the "C" above it is known as the ***chromatic scale***. Otherwise an octave as you may know it is technically a **scale**. C major scale would be C, D, E, F, G, A, B, C.

This is where I highly recommend checking out [Wolfram|Alpha](http://www.wolframalpha.com/). Check this out.

![Wolfram Alpha result for "midi note 48": C3, its place on a keyboard, the C major and C minor scales, and a frequency of 130.813 Hz](/images/learning-music-theory-with-ruby/wolfram-alpha-result-for-midi-note-48-c3-its-place-on-a.webp)

![Wolfram Alpha result for the C major scale](/images/learning-music-theory-with-ruby/wolfram-alpha-result-for-the-c-major-scale.webp)

The velocity is how hard you hit it and the timestamp is when the event occurs.

## Input MIDI (detailed)

*Originally posted October 21, 2014*

Input gets a bit messier. Let's try hitting the 3 lowest keys at the same time.

Windows desktop (Akai controller):

```text
Select a MIDI input...
0) MPK mini
> 0
{:data=>[144, 4, 109], :timestamp=>2249}
{:data=>[144, 2, 110], :timestamp=>2261}
{:data=>[144, 0, 107], :timestamp=>2281}
{:data=>[128, 4, 127], :timestamp=>2404}
{:data=>[128, 2, 127], :timestamp=>2421}
{:data=>[128, 0, 127], :timestamp=>2441}
```

Linux laptop (same Akai controller):

```text
Select a MIDI input...
0) MPK mini
> 0
{:data=>[144, 2, 98, 144, 4, 85, 144, 0, 74], :timestamp=>2503.303289413452}
{:data=>[128, 2, 127, 128, 4, 127, 128, 0, 127], :timestamp=>2703.5062313079834}
```

### Huh? Why are there different responses?

Well my Windows machine, for some reason, is a bit slow. Even though I hit those keys at the same time, it got to my machine at 3 different timestamps. And it released on different timestamps too. My Linux machine however is very lightweight (ALSA is quick), and it registered all 3 key hits on the same timestamp. Therefore it sent it as one message.

It basically reads as...

```text
{:data=>[144, 2, 98, 144, 4, 85, 144, 0, 74], :timestamp=>2503.303289413452}
```

data is key_press_down, of the 2nd key, at velocity of 98... key_press_down, of the 4th key, at velocity of 85... etc.

In short, I have to account for possible multiple messages sent at the same time. And figure out how to speed up my Windows PC for faster/correct timestamp responses from this input. That's for a later time.

### Synthesizer

I tried this with my synthesizer, and I instantly got bombarded with a million messages without hitting any keys...

```term
Select a MIDI input...
0) CASIO USB-MIDI
2) Yamaha MX49/MX61
3) Yamaha MX49/MX61
4) Yamaha MX49/MX61
5) Yamaha MX49/MX61
6) Yamaha MX49/MX61
> 2
{:data=>[248, 248, 254, 248, 248], :timestamp=>1302.0784854888916}
{:data=>[248, 248, 248, 248], :timestamp=>1402.193307876587}
{:data=>[248, 254, 248, 248], :timestamp=>1502.3064613342285}
{:data=>[248, 248, 248, 248], :timestamp=>1602.4394035339355}
{:data=>[248, 254, 248, 248], :timestamp=>1702.53324508667}
{:data=>[248, 248, 248, 248], :timestamp=>1802.668571472168}
{:data=>[248, 254, 248, 248], :timestamp=>1902.7447700500488}
{:data=>[248, 248, 248, 248], :timestamp=>2002.882719039917}
{:data=>[248, 248, 254, 248, 248], :timestamp=>2103.0611991882324}
{:data=>[248, [[yellow,bold:145, 50, 86, 145, 48, 81]], 248, 248], :timestamp=>2203.1335830688477}
{:data=>[248, 248, 254, 248, 248], :timestamp=>2303.2612800598145}
{:data=>[248, 248, 248, 248], :timestamp=>2403.317928314209}
{:data=>[145, 52, 0, [[yellow,bold:145, 50, 0, 145, 48, 0]], 248, 254, 248, 248], :timestamp=>2503.4666061401367}
{:data=>[248, 248, 248, 248], :timestamp=>2603.61385345459}
{:data=>[248, 254, 248, 248], :timestamp=>2703.730821609497}
```

What's going on here? Why so much?

Again, digging through the [MIDI messages chart](http://www.midi.org/techspecs/midimessages.php), 248 corresponds to a timing clock, or a [beat clock](http://en.wikipedia.org/wiki/MIDI_beat_clock) used to synchronize the synthesizer with software. 254, active sensing, is an "[are you still there?](http://www.portal2sounds.com/2640#q%3Dare%2520you%2520still%2520there)" message. Ignoring all that (which is a lot), where's my key press?

145 actually, I highlighted it. It was the second voice on my synth, also known as "channel 2". Voice 1 is "channel 1". I have a little LED which shows me the voices. Under the hood, this synth can use up to 16 channels for MIDI communication.

One more problem... not sure why, but notice there's no "note off"? 129? For some reason this device instead sends a "note on" (145) with 0 velocity. A little frustrating, but that's what it appears to be doing. Maybe it has a reason.

![Yamaha MX49 synthesizer](/images/learning-music-theory-with-ruby/yamaha-mx49-synthesizer.webp)

So yeah, potentially a lot more to parse for each individual message if you want to get out just note information.

## MIDI key press to note translation

*Originally posted October 21, 2014*

*(While this section is decent at translating a MIDI key number to a letter, it was wrong about sharps and flats in certain contexts. For a better naming convention, see the [circle of fifths](#circle-of-fifths-and-for-loops) sections below.)*

So I hit key 70 on the piano... what is that, an A? B? C sharp? We should translate that. But this could get a little weird.

It's both A# and Bb? Yes.

![Wolfram Alpha showing A sharp and B flat are the same key](/images/learning-music-theory-with-ruby/wolfram-alpha-showing-a-sharp-and-b-flat-are-the-same-key.webp)

Oh and there's no B#... it's just C.

![Wolfram Alpha showing B sharp is the same key as C](/images/learning-music-theory-with-ruby/wolfram-alpha-showing-b-sharp-is-the-same-key-as-c.webp)

### Frequency

Why there's no standard B# has to do with the frequency spacing between the notes. It has to do with something called a "[cent](http://en.wikipedia.org/wiki/Cent_%28music%29)".

> The **cent** is a [logarithmic](http://en.wikipedia.org/wiki/Logarithmic_scale) unit of measure used for musical [intervals](http://en.wikipedia.org/wiki/Interval_%28music%29).

Even the Wikipedia page got ahead of me in theory and physics a bit, so I'll dial it back a notch. All I know is a certain frequency increase is enough to raise you a half step (also known as a semitone). B happens to sharpen into C. However, sharpen C a half step and you're not quite to D yet (a whole step), you're at C#. Maybe I can explain it better later, I'd have to read more.

### So when do you call it sharp or flat?

(Updated logic in the [circle of fifths](#circle-of-fifths-and-for-loops) section.)

For my program, I decided to use direction to define the name. And I'm not even sure that's right. But if you start with a C, you can sharpen it (raise a half step) to C#. If you start with a D, you can flatten it (lower a half step) to Db. Yes same note, but the notation depends on direction.

I made a [chromatic scale](http://en.wikipedia.org/wiki/Chromatic_scale) [hash table](http://www.ruby-doc.org/core-1.9.3/Hash.html) to define this in code. (phew)

```ruby
@@chromatic_scale =
{
0 => 'A',
1 => ['A#','Bb'],
2 => 'B',
3 => 'C',
4 => ['C#','Db'],
5 => 'D',
6 => ['D#','Eb'],
7 => 'E' ,
8 => 'F',
9 => ['F#','Gb'],
10 => 'G',
11 => ['G#','Ab']
}
```

This is for a Transcribe (static) class. Here I hold a buffer of the last key (and translated note) played so I know whether to sharpen or flatten a note with two possible outcomes (like A# and Bb). I do ignore possible phrasings like B# or Cb because of how a piano is laid out, it doesn't seem proper.

Translating a note is as...

```ruby
letter = @@chromatic_scale[(key+3)%12]
```

Why the plus 3? Oh, MIDI note 0 is actually C, but my hash defines that as an A. To keep my hash more readable, I increase the note read to the correct placement of my hash. I could shift the notes in the hash, but this is just a quirk of an 88-key piano starting on C0 and ending on C9.

[Modulus](http://www.tutorialspoint.com/ruby/ruby_operators.htm) 12 keeps it bound between 0 and 11 essentially. Note 12 is an "A", but my hash table doesn't go that high. Rather than repeat myself, 12%12 is 0 or "A". 13%12 is 1 or "A#/Bb".

And if that letter has two results, I can check the buffer to see if it should be sharp or flat. And save it as the last played note.

```ruby
if letter.size != 1
  if @@last_key == key
    letter = @@last_note
  elsif @@last_key < key
    letter = letter[0]
  else
    letter = letter[1]
  end
end
@@last_key = key
@@last_note = letter
```

With my note to string method, I can now print out key presses in a readable fashion. Note that key 49 shows up as both sharp and flat due to direction. (Something I'll have to research if it's desired or not, but I like it.)

```text
Debug Midi input running..
C     key: 48    press: down    velocity: 95     time: 2852
D     key: 50    press: down    velocity: 103    time: 3618
E     key: 52    press: down    velocity: 104    time: 4195
C     key: 48    press: down    velocity: 49     time: 9910
C#    key: 49    press: down    velocity: 106    time: 10529
D     key: 50    press: down    velocity: 0      time: 11531
Db    key: 49    press: down    velocity: 106    time: 12286
```

## Concurrent MIDI controller and PC keyboard input with multithreading

*Originally posted October 22, 2014*

That is a wallop of a title. Let me explain my problem first...

After playing with MIDI input from my MIDI controller, I quickly realized I had a problem. I was forever looping and displaying MIDI keys and was completely locked out of the computer keyboard interacting with my program. I wanted the computer keyboard to be able to quit the program or begin recording notes from the MIDI controller... I wanted two inputs at the same time.

I handled this with [multithreading](http://www.tutorialspoint.com/ruby/ruby_multithreading.htm). Threads essentially allow me to run multiple code blocks at the same time. In my case, this allows me to read and do things with two input devices at the same time.

1. **MIDI controller thread** has a *do forever* loop accepting input from the MIDI controller, converting MIDI messages into notes, and displaying to the console.
2. **Keyboard thread** has a *do forever* loop accepting input from the computer keyboard, and invoking actions like quitting or recording. This thread could be used to kill or create the *MIDI controller thread*, though currently I let them both run separately. This thread can exit the program, terminating both threads.

Here's a stripped down version of this input class in action.

```ruby
# input class
# handles concurrent midi and pc keyboard input
class Input
 attr_accessor :midi, :midi_thread, :keyboard_thread, :notes_buffer

 def initialize()
  @midi = UniMIDI::Input.gets

  # midi thread for input
  @midi_thread = Thread.new {
   midi_begin
  }

  # keyboard thread for input
  @keyboard_thread = Thread.new {
   keyboard_begin
  }

  # show menu
  menu

  # loop forever until threads are killed
  while true
  end
 end

 # menu of commands
 def menu()
  puts "Commands: h (help), q (quit)"
  puts "Debug Midi input running.."
 end

 # continual midi input
 def midi_begin()
  @midi.open do |input|
   loop do
    note = Note.new(input.gets)
    if note.key_down
        puts note
     end
    end
   end
  end
 end

 # continual keyboard input
 # accepts commands
 def keyboard_begin()
  loop do
   key = gets.chomp
   if key == "q" or key == "quit"
      puts "Quitting"
      exit
   elsif key == "h" or key == "help"
      menu
   else
      puts "Unknown command"
      menu
   end
  end
 end
end
```

## Circle of fifths and for loops

*Originally posted October 22, 2014*

*(Learning from mistakes made here in naming notes, I wrote a [revised circle of fifths/fourths](#circle-of-fifthsfourths-revised) section below.)*

I can't get very far into music theory without mentioning the *[circle of fifths](http://en.wikipedia.org/wiki/Circle_of_fifths)*. What is it? It's this scary chart used to scare away potential audio engineering majors.

![The circle of fifths, showing major and minor keys with their key signatures](/images/learning-music-theory-with-ruby/the-circle-of-fifths-showing-major-and-minor-keys-with-thei.webp)

Step away, let's start with something easy.

C major scale. That's all the white notes on a piano.

```text
C D E F G A B C
```

Ah, evenly spaced notes. Well... not quite. Let's define distances between notes.

- **Half step (semitone):** one key up or down. Example: C to C#
- **Whole step (tone):** two keys up or down. Example: C to D

Let's break down distances in this scale.

![C major scale on a piano, with whole and half steps marked between the keys](/images/learning-music-theory-with-ruby/c-major-scale-on-a-piano-with-whole-and-half-steps-marked-b.webp)

So the 3rd and 7th are half steps. Let's pump out the C major scale in a loop, just keep in mind that weirdness of the 3rd and 7th being a different distance apart.

```ruby
load 'chord.rb'

# create a C note
note = Note.new(48, 80, true, Time.now.getutc)
scale = Chord.new([note])

puts "\nC major scale\n\n"
print "BEGIN\t",scale, "\n"

for i in 1..7
  # copy note
  note = (note.dup)
  if(i==3 or i==7)
    print "HALF  \t"
    note.transpose(1)
  else
    print "WHOLE \t"
    note.transpose(2)
  end
  scale.add_note(note)
  puts scale
end
```

Output:

```text
C major scale

BEGIN   C
WHOLE   C D
WHOLE   C D E
HALF    C D E F
WHOLE   C D E F G
WHOLE   C D E F G A
WHOLE   C D E F G A B
HALF    C D E F G A B C
```

Note transpose shifts the note up by an amount, either a half step (1 key) or whole step (2 keys). The chord object is an array of notes... but it's more appropriate to call it a scale here.

Keeping the logic of the 3rd and 7th, what happens if I start shifting the entire chord?

```ruby
puts "Shifting through scales...","\n"

letter = scale.notes[0].letter
puts "#{letter} major scale"
puts scale, "\n"

for i in 1..7

  step = ""
  if(i==3 or i==7)
    scale.transpose(1)
    step = 'HALF'
  else
    scale.transpose(2)
    step = 'WHOLE'
  end

  letter = scale.notes[0].letter
  puts "#{letter} major scale\t\t#{step} STEP"
  puts scale, "\n"
end

puts "-----------------------------","\n"
```

Output:

```text
Shifting through scales...

C major scale
C D E F G A B C

D major scale           WHOLE STEP
D E F# G A B C# D

E major scale           WHOLE STEP
E F# G# A B C# D# E

F major scale           HALF STEP
F G A A# C D E F

G major scale           WHOLE STEP
G A B C D E F# G

A major scale           WHOLE STEP
A B C# D E F# G# A

B major scale           WHOLE STEP
B C# D# E F# G# A# B

C major scale           HALF STEP
C D E F G A B C
```

Sweet, a little weird, but that's correct. But what's with that ordering of the circle of fifths? Well that circle, when you go around it clockwise, tells you how many sharps you have. And when you go around it counter-clockwise, how many flats you have.

Most importantly it's called **fifths** for a reason. Instead of incrementing by one or two, it's "fifths". What's the fifth note in a C major scale?

C D E F **G** A B C

G. G major scale has one sharp. Follow the chart clockwise. What's the 5th note in a G major scale? We already made them.

G A B C **D** E F# G

D. D major scale has two sharps. Etc, etc. We're programmers, let's throw more FOR loops at the situation. Let's shift an entire scale by its 5th member a bunch...

```ruby
puts "Circle of fifths to the right...", "\n"

letter = scale.notes[0].letter
puts "#{letter} major chord"
puts scale, "\n"

for i in 1..12

  fifth = 7

  step = ""
  scale.transpose(fifth)

  letter = scale.notes[0].letter
  puts "#{letter} major scale\t\t#{step} STEP"
  scale.fix_sharp_flats()
  puts scale
  puts
end

puts "-----------------------------", "\n"
```

Oh, god, did you catch I incremented by 7 when I said "fifths"? Well... the fifth note in the scale is seven half steps up. I hope that doesn't confuse you, but yes, that's what I mean by "fifth". 5th note in scale and 7 semitones away are the same thing.

Output:

```text
Circle of fifths to the right...

C major chord
C D E F G A B C

G major scale
G A B C D E F# G

D major scale
D E F# G A B C# D

A major scale
A B C# D E F# G# A

E major scale
E F# G# A B C# D# E

B major scale
B C# D# E F# G# A# B

Gb major scale
  (correcting G# to Ab)
  (correcting A# to Bb)
  (correcting C# to Db)
  (correcting D# to Eb)
  (correcting F# to Gb)
Gb Ab Bb B Db Eb F Gb

Db major scale
  (correcting D# to Eb)
  (correcting F# to Gb)
  (correcting G# to Ab)
  (correcting A# to Bb)
  (correcting C# to Db)
Db Eb F Gb Ab Bb C Db

Ab major scale
  (correcting A# to Bb)
  (correcting C# to Db)
  (correcting D# to Eb)
  (correcting G# to Ab)
Ab Bb C Db Eb F G Ab

Eb major scale
  (correcting G# to Ab)
  (correcting A# to Bb)
  (correcting D# to Eb)
Eb F G Ab Bb C D Eb

Bb major scale
  (correcting D# to Eb)
  (correcting A# to Bb)
Bb C D Eb F G A Bb

F major scale
  (correcting A# to Bb)
F G A Bb C D E F

C major scale
C D E F G A B C
```

Holy cow, circle of fifths going clockwise. Okay, what's with the correction of sharps to flats?

Well, I made mistakes. I assumed sharps for everything. Previously I thought you called something sharp or flat based on direction. Sharpening being raising up and flattening being lowering. Which is true... but here there's no direction or progression of music.

It took a while looking at that chart, but I noticed a trick. When the first note begins with a flat... everything should be flats. Checking my scales with a cheat sheet, I realized I first got the G flat major scale off. I thought it was...

```text
Gb G# A# B C# D# F F#
```

But that first and last note are identical... and should be displayed the same. And everything should be flats. ***It's still all the same keys, it's equivalent values, it's just more "proper".***

```text
Gb Ab Bb B Db Eb F Gb
```

(There's a little bit more to this correction behind the scenes, such as the correction on the F major scale... you can look into the code for that one. It involves that A was already played, so A#... is better named Bb.)

I created a correction which looks at all notes in a scale and fixes sharps to flats when they're probably wrong. Maybe not the best way I can approach this, but it works.

Another example I guessed wrong and corrected.

```text
Db D# F F# G# A# C C#
  (correcting D# to Eb)
  (correcting F# to Gb)
  (correcting G# to Ab)
  (correcting A# to Bb)
  (correcting C# to Db)
Db Eb F Gb Ab Bb C Db
```

Much better.

And there you go, circle of fifths and making mistakes. This will work on relative minor scales too... if you're jumping ahead in your knowledge of music theory. Later, I haven't coded how to transform major scales to minor type scales yet. :)

**Works counterclockwise too, the only difference in the FOR loop is the transpose amount is multiplied by -1 to go the other direction.**

## Circle of fifths/fourths revised

*Originally posted October 28, 2014*

I didn't feel my circle of fifths/fourths implementation was all that clean. I'd made a fair amount of assumptions and mistakes on when to name a note a sharp or a flat. It was working, the key shifting and math logic was all correct, but the naming involved corrections and was a bit messy. Shouldn't I be able to do this without guessing at the letter names of sharps and flats? While I was contemplating this, I hit a bizarrely named note I just got *flat* wrong.

Gb major scale:

Gb, Ab, Bb, ***Cb***, Db, Eb, and F.

Wait wait wait... you don't mean B? My hash table doesn't account for a C flat... B sharp... F flat... E sharp... oh no! Why isn't it just B, C, E, and F respectively? What's going on...

**So, I rewrote the algorithm from scratch.** Forget the letters, what exactly happens to each note as you traverse clockwise or counterclockwise around this circle?

[![Circle of fifths chart from basicmusictheory.com](/images/learning-music-theory-with-ruby/circle-of-fifths-chart-from-basicmusictheory-com.webp)](https://www.basicmusictheory.com/topic/circle-of-fifths)

### Circle of fifths: clockwise operation

```text
Take a major scale:
 1  2  3  4  5  6  7

[1  2  3  4 ][5  6  7 ]    Split on 5th
[5  6  7 ][1  2  3  4 ]    Swap
[5  6  7 ][1  2  3  4#]    Sharpen the 7th (last note)

Next major (5th) scale:
 5  6  7  1  2  3  4#

You can copy the first note to the last if you like. This completes the scale.
 5  6  7  1  2  3  4# (5)
```

Circle of fifths code:

```ruby
  def fifths
    shifted_notes = []

    # swap, don't forget zero-indexing
    for i in 4..6
      shifted_notes.push(@notes[i])
    end
    for i in 0..3
      shifted_notes.push(@notes[i])
    end

    # append beginning note to end
    shifted_notes.push(shifted_notes[0])

    # sharpen the 7th note
    if shifted_notes[6].flat?
      shifted_notes[6].letter = shifted_notes[6].letter[0]
    else
      shifted_notes[6].letter += "\#"
    end
    @notes = shifted_notes
  end
```

### Circle of fourths: counterclockwise operation

```text
Take a major scale:
 1  2  3  4  5  6  7

[1  2  3 ][4  5  6  7 ]    Split on 4th
[4  5  6  7 ][1  2  3 ]    Swap
[4  5  6  7b][1  2  3 ]    Flatten the 4th

Next major (4th) scale:
 4  5  6  7b  1  2  3

You can copy the first note to the last if you like. This completes the scale.
 4  5  6  7b  1  2  3 (4)
```

Circle of fourths code:

```ruby
  def fourths
    shifted_notes = []

    # swap, don't forget zero-indexing
    for i in 3..6
      shifted_notes.push(@notes[i])
    end
    for i in 0..2
      shifted_notes.push(@notes[i])
    end
    shifted_notes.push(shifted_notes[0])

    # flatten the 4th note
    if shifted_notes[3].sharp?
      shifted_notes[3].letter = shifted_notes[3].letter[0]
    else
      shifted_notes[3].letter += "b"
    end
    @notes = shifted_notes
  end
```

### A couple of detailed runs

```text
Circle of fifths (clockwise):

C major scale:
 C  D  E  F  G  A  B

[C  D  E  F ][G  A  B ]    Split on 5th
[G  A  B ][C  D  E  F ]    Swap
[G  A  B ][C  D  E  F#]    Sharpen the 7th

G major scale:
 G  A  B  C  D  E  F# (G)
---------------------------------
Circle of fifths (clockwise):

G major scale:
 G  A  B  C  D  E  F#

[G  A  B  C ][D  E  F#]    Split on 5th
[D  E  F#][G  A  B  C ]    Swap
[D  E  F#][G  A  B  C#]    Sharpen the 7th

D major scale:
 D  E  F# G  A  B  C# (D)
---------------------------------
Circle of fourths (counterclockwise):

D major scale:
 D  E  F# G  A  B  C#

[D  E  F#][G  A  B  C#]    Split on 4th
[G  A  B  C#][D  E  F#]    Swap
[G  A  B  C ][D  E  F#]    Flatten the 4th

G major scale:
 G  A  B  C  D  E  F# (G)
---------------------------------
Circle of fourths (counterclockwise):

G major scale:
 G  A  B  C  D  E  F#

[G  A  B ][C  D  E  F#]    Split on 4th
[C  D  E  F#][G  A  B ]    Swap
[C  D  E  F ][G  A  B ]    Flatten the 4th

C major scale:
 C  D  E  F  G  A  B (C)
---------------------------------
Circle of fourths (counterclockwise):

C major scale:
 C  D  E  F  G  A  B

[C  D  E ][F  G  A  B ]    Split on 4th
[F  G  A  B ][C  D  E ]    Swap
[F  G  A  Bb][C  D  E ]    Flatten the 4th

F major scale:
 F  G  A  Bb C  D  E (F)
---------------------------------
Circle of fourths (counterclockwise):

F major scale:
 F  G  A  Bb C  D  E

[F  G  A ][Bb C  D  E ]    Split on 4th
[Bb C  D  E ][F  G  A ]    Swap
[Bb C  D  Eb][F  G  A ]    Flatten the 4th

Bb major scale:
 Bb C  D  Eb F  G  A (Bb)
```

## Minor scales

*Originally posted October 28, 2014*

You've no doubt noticed the minor scales on the circle of fifths/fourths. Minor scales are generally melancholy and popular in modern music.

A good comparison of the difference between major and minor is to go listen to [R.E.M. - Losing My Religion](https://www.youtube.com/watch?v=MPxVm8663Zo) in its original natural A minor scale (F major chord in the middle). Then compare it against the [transposed version in A major](https://www.youtube.com/watch?v=y6KmiIq2-m8) (F# minor chord in the middle). It sounds weirdly happier and out of place in the altered version. The relationships of notes and the progression of the song are correct, but the tone is bizarre.

There's a few different minor scales I'd like to touch on.

### Relative minor

Relative minor is the associated minor scale to an existing major scale. It is found by only one swap operation and that's it. You can find it in the circle of fifths/fourths.

Take a major scale, knock off the repeating last letter:

```text
C major scale:
  C  D  E  F  G  A  B  (C)
  C  D  E  F  G  A  B
```

![C major scale highlighted on a piano keyboard](/images/learning-music-theory-with-ruby/c-major-scale-highlighted-on-a-piano-keyboard.webp)

![C major scale on a treble staff](/images/learning-music-theory-with-ruby/c-major-scale-on-a-treble-staff.webp)

```text
Split after the 5th
  [C  D  E  F  G ][A  B ]

Swap
  [A  B ][C  D  E  F  G ]

That's your relative minor.
A minor scale (relative minor to C major):
  A  B  C  D  E  F  G
  A  B  C  D  E  F  G  (A)
```

![A minor scale highlighted on a piano keyboard](/images/learning-music-theory-with-ruby/a-minor-scale-highlighted-on-a-piano-keyboard.webp)

![A minor scale on a treble staff](/images/learning-music-theory-with-ruby/a-minor-scale-on-a-treble-staff.webp)

### Natural minor

A common transformation of a major scale into its minor scale.

Take a major scale and flatten the 3rd, 6th, and 7th notes:

```text
C major scale:
  C  D  E   F  G  A   B   (C)

C minor scale:
  C  D  Eb  F  G  Ab  Bb  (C)
```

![C natural minor scale highlighted on a piano keyboard](/images/learning-music-theory-with-ruby/c-natural-minor-scale-highlighted-on-a-piano-keyboard.webp)

![C natural minor scale on a treble staff](/images/learning-music-theory-with-ruby/c-natural-minor-scale-on-a-treble-staff.webp)

### Harmonic minor

Harmonic minor sounds Arabic, or like *Arabian Nights*.

Take a major scale and flatten the 3rd and 6th notes:

```text
C major scale:
  C  D  E   F  G  A   B  (C)

C harmonic minor scale:
  C  D  Eb  F  G  Ab  B  (C)
```

![C harmonic minor scale highlighted on a piano keyboard](/images/learning-music-theory-with-ruby/c-harmonic-minor-scale-highlighted-on-a-piano-keyboard.webp)

![C harmonic minor scale on a treble staff](/images/learning-music-theory-with-ruby/c-harmonic-minor-scale-on-a-treble-staff.webp)

### Melodic minor

Less commonly used.

Take a major scale and flatten the 3rd note only:

```text
C major scale:
  C  D  E   F  G  A  B  (C)

C melodic minor scale:
  C  D  Eb  F  G  A  B  (C)
```
