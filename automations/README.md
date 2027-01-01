# Automations

This folder contains all of my organized automations along with some
explanations of what I do and why.

Please note that automations are not the only way to automate things in Home
Assistant. Some of the magic is also managed through [scripts](../scripts),
[template sensors](../configuration.yaml?l=60),
[custom integrations](../custom_components) or add-ons.

Also, I used to have more automations when I was in Canada but since I'm moved
multiple times during the last 2 years I did not had time to bring them all back
(some also don't make sense anymore). They are still in a
[branch](<https://github.com/Giom-V/Home-assistant/tree/620sapins-rpi3b-hassbian/automations>)
I created when I moved.

Since I'm usually documenting way after writing the automations I also
sometimes add ideas on how I could have made them better.

## WIP/Prototypes

I usually prototype or start my automations using the UI editor, so my WIP
automations are usually located in the root
[automations.yaml](../automations.yaml) file. They should also normally be in a
branch and in a pull request so it should be transparent to whoever only looks
at my master branch. But sometimes I'm lazy so the file isn't always (well...
rarely) empty as it should be.

## Set-up

The way I'm managing having this folder with different files who contains
automations, and on top of that keeping the root
[automations.yaml](../automations.yaml) file is that way:

- in the main [configuration.yaml](../configuration.yaml), this line
  `packages: !include_dir_named integrations` makes it so each integration has
  its own file in the [integrations/](../integrations/) folder.

- in the [integrations/](../integrations/) folder we have a
  [automations.yaml](../integrations/automations.yaml) file.

- in this [automations.yaml](../integrations/automations.yaml) we first load
  everything from this [automations/](../automations/) folder using this line:
  `automation manual: !include_dir_merge_list ../automations/`

- the next line, `automation ui: !include ../automations.yaml` loads the root
  [automations.yaml](../automations.yaml) file

## My automations

### [Air purifier](air_purifier.yaml)

Those automations are related to my air purifier located in my office. That's
the reason why their are all using the `input_boolean.working` value that
indicates if I'm working in my office or not. That value is managed in
[`working.yaml`](#working), documented below.

There are 3 automations:

- `Turn on Air Purifier when I start working`: As its name implies starts the
  air purifier when I start working.

- `Turn off Air Purifier when I'm off`: Turns it off when I stop working

- `Turn off Air purifier for a while if the air quality is good`: In case the
  air quality is good enough (PM5 under 2 for 5mn), I then turn off the air
  purifier until it becomes bad (PM5 over 5) for at least 15mn. This is meant to
  save energy and extend filters life.

### [Alerts](alerts.yaml)

Those automations are meant to alert me if something weird is going on, eg. an
abnormal temperature.

There are currently only 2 automations:

- `Alert me if the temperature is too low`: In case the temperature in any
  of the indoor rooms (including the basement) goes below 10 degrees, alert me
  through Google Chat and my Google Homes.

- `Alert me if the temperature is too high`: Same if the temperature goes over
  30 (to be tweaked since I think it happens quite frequently in summer)

I also used to have automations related to noise and moisture but they were
using my [Minut Point](<minut.com>) devices but since I can't inteface them with
HA I had to get rid of the automations. I also used to have 2 automations
related to my freezer, using a door sensor because my daughter used to forget to
close it, but I now have a new freezer which beeps so I also disabled the
automations. I'm still keeping them all here as reference.

#### Future improvements for alerts

- Maybe having different upper values for the temperature depending on the
  seasons
- I should group all temperature sensors in a group so that I won't have to list
  them all in each automation
- Leak detection

### [Away mode](away_mode.yaml)

Those automations are also related to something unexpected happening at home,
but the caveat with the [alerts](#alerts) is that those ones should not trigger
if somebody is at home. They are mostly related to multiple ways of detecting
presence, from the using cameras or motion sensors to lights being switched on.

There are also some tentative for presence simulation.

All those automations are using the 3 helpers

- `binary_sensor.people_home` indicates if someone who's tracked (my wife
  and I) are home. The issue is that it doesn't take into account that my
  daughter could be [home alone](<https://en.wikipedia.org/wiki/Home_Alone>),
  which for now does not happen often since she's still young or that we may
  have visitors (my parents or my in-laws for ex.), which is a case that
  happens quite often.

- [`input_boolean.visitors`](visitors.md) is meant to solve that problem. It
  indicates that we have someone visiting and prevents the different
  automations from triggering.

- `input_boolean.away_mode` indicates that the "alarm/alerts" are set. Using
  such a helper lets us clearly see the status and also let us overwrite it if
  needed.

All those helpers are exposed to Google home so that we can easily
switch/overwrite them.

The different automations are:

- [`Switch Away mode on when we are away for more than an hour`
](away_mode.yaml#L58): This is the automation that switches the
  `input_boolean.away_mode` value to on when we are away, this then enables all
  the other automations. There's a slight delay to prevent the alarm to switch
  too often, to cover for when we leave our daughter for a short while, or if
  the geofencing becomes flaky and our home/away presence switches.

- [`Switch Away mode off when we come back`](away_mode.yaml#L82): This is the
  reverse automation, setting off `input_boolean.away_mode` and the alerts. It
  also sets the media players volumes back to normal since the alerts are
  raising them to the maximum.

- `Switch motion detection and alarms on when the away mode is on` and
  `Switch motion detection off when the away mode is off`: These used to switch
  the motion detection of my Dafang camera on and off when we were home/away,
  but that's not possible with my new Reolink cameras so I disabled the
  automations.

- [`Motion detected`](away_mode.yaml#L107): Sends an alert (via Google Chat),
  and shout through all the media players if motion is detected by one of the
  cameras. Mode is `single` because I don't want the script to restart if
  motion is continuously detected.

- [`Door opened while away`](away_mode.yaml#L182): Does the same thing but if a
  door is opened.

- [`Movement detected while away`](away_mode.yaml#L254): Same again but if one
  of the motion sensors sees something.

- [`Lights switched on while away`](away_mode.yaml#L305): Same with lights being
  switched on, the problem being that we also want to switch on the lights for
  presence detection, so for now the lights used for the presence are not in
  this automation.

- [`Presence simulation Bureau`](away_mode.yaml#L338): Presence detection in
  my office. It uses randomness for more realness. Starts at a random time
  between 30 before sunset and 15mn after and ends between 11PM and 11:15PM.

- [`Presence simulation Aurore's bedroom`](away_mode.yaml#L365): Same thing
  but with slightly different times (the worst that could happen would be to
  have all lights switching on and off at the same time).

- [`Reboot HA every week when we are away`](away_mode.yaml#L392): This one is
  a failsafe. When I'm away for a long time I want to be certain HA is not
  frozen, so I like to reboot it at least once a week. I also have a Shelly
  plug that I program to reboot the modem every week for the same reason.

A more detailed documentation of those automations can be found in the
[`alarms.md`](alarms.md) file.

#### Future improvements for the away mode

- Use a scene to set the volume of the media players back when we come back
  (except it might not work with "all")
- Switch off the TV after the alerts
- Switch cameras on/off depending on the away state instead of jsut the motion
  detection
- Use app notifications for the alerts
- Send pictures alongside the notifications when something is detected by the
  cameras
- Find a way to have both the lights alert and presence detection
- Continue to improve presence simulation (TV, or rando; colars in the living
  room to simulate it)

### [Basement](basement.yaml)

Automations related to the basement.

- `Basement lights power saver`: Switch off basement lights if they were left on.

### [Bassin](bassin.yaml)

Automations related to the pond.

### [Bureau](bureau.yaml)

Automations related to the office.

### [Cannes](cannes.yaml)

Automations related to the Cannes apartment.

### [Car](car.yaml)

- These are all the automations related to my car and its charger since I
  only wanna charge it during off-peak hours (and later on when producing a
  surplus of electricity with panels).

The automations are:

- `Turn on the car's chargeur only during off-peak hours`: Switches on/off
  the plug controlling the car charger depending on the off-peak hours. I'm
  quite satisfied to have managed to do that in one automation instead of two.

- `Preheat the car`: In winter, on school days, and if we are home, if the
  temperature is low, preheat the car just before when we have to go to school.

- `Lock car when at home for at least an hour`: I very often forget to close my
  car's door so this is a failsafe.

- `Reload Kia integration when it's down`: Sadly the Kia integration can but
  flaky so this aims at making things better.

There's also a bunch of automations related to logging my car consumption but
since they don't work at the moment you should just ignore them.

#### Future improvements for the car

- Add a failsafe when HA is booted to check on the off-peak hours and set the
  charger status accordingly
- Only preheat the car if it's not a holiday (using the calendar integration)

### [Chambre Aurore](chambre_aurore.yaml)

Automations related to Aurore's bedroom.

### [Chambre Rose](chambre_rose.yaml)

Automations related to the pink bedroom.

- `Penderie - Activation / Extinction selon planning`: Controls the wardrobe
  light based on schedule (active 09:00-22:00 on weekdays, 12:00-23:00 on
  weekends and holidays).

### [Chauffage](chauffage.yaml)

Automations related to heating:

- `Alert when the water tank is too cold`: Sends a notification if the top of the DHW tank drops below 40 °C for an hour.
- `Alert when Solisart solar collector loop valve is closed or blocked`: Alerts when solar circulators run for 15 minutes with abnormal collector stagnation / delta-T.
- `Solisart: Alert on Google Chat when controller is unreachable`: Sends a Google Chat alert (`rest_command.gchatalert`, throttled to once per 6 hours) when Solisart entities become `unavailable` for 15 minutes or when the controller drops off UniFi while its last heartbeat exceeds 35 minutes.
- `Solisart: Boost heating on vacation or holiday weekdays at 9am or upon return`: Automatically triggers a 4-hour Boost on ground floor and/or first floor at 09:00 (or upon returning home / exiting Solisart holiday mode between 09:00 and 15:30) on school-vacation or public-holiday weekdays when home and currently on a Reduced setpoint below Comfort temperature (skipping the start if solar thermal is already hot and room temperature is above `max((T_reduit + T_confort) / 2, T_confort - 1 °C)`, or if remaining solar forecast >= 5.5 kWh with room temperature above `max((T_reduit + 2 * T_confort) / 3, T_confort - 0.7 °C)`).
- `Solisart: Stop heating boost when solar thermal takes over or comfort is reached`: Automatically turns off an active Reduced-slot Boost on ground floor and/or first floor once solar collectors deliver sustained heat (`>= 2,000 W` or collector outlet `>= 32 °C` for 5 minutes with room temperature `>= max((T_reduit + T_confort) / 2, T_confort - 1 °C)`, freeing `valve.v3v_pac` for direct solar heating) or once the zone reaches its effective Comfort-capped target (`min(T_confort, T_base + Offset_boost)`).
- `Solisart: Ask to preheat DHW the evening before vacation return` (and companion state-machine automations): Reboot-resilient workflow (`input_select.solisart_prechauffage_ecs_retour`) asking at 20:00 the evening before `datetime.fin_vacances_solisart` via actionable HA mobile notification and Google Chat (with first-answer mutual exclusion via `script.solisart_reponse_prechauffage_ecs`) whether to preheat the DHW tank during off-peak hours (22:00–06:00), returning DHW to `Solaire seul` at 06:00 and restoring `Solaire+PAC` upon arrival home.

### [Cleaning Lady](cleaning_lady.yaml)

Away-mode arrival and departure notifications (`notify.guillaume_et_claire`)
during active Google Calendar `"Ménage"` shifts
(`binary_sensor.cleaning_lady_present`, `±15 min` margin), triggered by garage
door motor power (`sensor.porte_garage_power`), basement Reolink AI Person
detection (`binary_sensor.sous_sol_person`), or basement door opening
(`binary_sensor.porte_sous_sol_contact`), with a 10-minute indoor quietness
check on departure to ignore mid-shift trash runs.

### [Documentation](documentation.yaml)

- `Generate Devices Markdown`: Generates a `devices.md` file listing all
  devices and entities, organized by floor and room. This runs every night
  and when new entities are added.

### [La Plagne](la_plagne.yaml)

Automations related to the La Plagne apartment.

### [Maison](maison.yaml)

General automations related to the house.

### [Meetings](meetings.yaml)

- These automations are meant to switch a light colors depending on if I'm
  in a meeting and if I'm talking (using the [Mutesync](<mutesync.com>) device
  and integration), but since I have set it up since my last move I'm not
  going to comment on it. It's quite straightforward so it shouldn't be hard
  to understand.

### [Night Time](nightTime.yaml)

These are old automations that I'm not using anymore and just keeping for
  reference. There were all meant to switch on some lights and changing their
  colors to give a hint to my daughter on whether it was time for the night
  routine or to go to bed.

### [Others](others.yaml)

Miscellaneous automations, mostly (all?) related to lights, which were not
fitting anywhere else.

These are:

- `Switch off lights 30mn after sunrise` and
  `Switch off lights 60mn after sunrise`: Except maybe for my office, all
  lights should be switched off during the day so this is what those
  automations do (just slightly later during the Canadian winter).

- `Switch off all lights when we go to bed`: Switches off all lights when it's
  time to go to bed (time set up in the `input_datetime.nighttime_end` helper)
  so that it forces us to do so instead of forgetting the time while watching a
  serie.

- `Switch off all lights when nobody's home for 30mn`: There's no need for
  lights if nobody is home.

#### Future improvements

- Not switching off lights if we have visitors

### [qBittorrent](qbittorrent.yaml)

Automations managing `switch.local_technique_qbittorrent_alternative_speed`
(turtle mode vs full speed on the NAS qBittorrent client) via
`binary_sensor.qbittorrent_should_throttle`:

- **Schedules** (`entities/schedule/qbittorrent.yaml`):
  `08:00–23:30` on regular weekdays (`qbittorrent_daytime_normal`) and
  `08:30–23:30` on weekends, French public holidays, and Rennes school
  vacations (`qbittorrent_daytime_holidays`).
- **Reduced speed (`ON`)** after a 2-minute debounce (immediate on Google Meet
  calls or PS5 / Remote Play wake): active when the house is occupied during
  daytime/evening (`binary_sensor.people_home` or `input_boolean.visitors`),
  when a work computer or meeting is active
  (`device_tracker.unifi_google_desktop_giom1`,
  `device_tracker.unifi_chromebook_google`, `device_tracker.unifi_ordi_claire`,
  `input_boolean.in_meet_meeting`), or during an active gaming / TV session
  (`binary_sensor.ps5_is_in_use` including Remote Play,
  `binary_sensor.tv_is_in_use`, or `binary_sensor.old_desktop_is_in_use` via
  `sensor.pc_bureau_power` hysteresis ignoring idle standby).
- **Full speed (`OFF`)** after a 5-minute debounce: active when the house is
  empty or at night (`23:30–08:00/08:30`) with no work computer or gaming
  session active.

### [Salle de bain](salle_de_bain.yaml)

Automations related to the bathroom.

### [Technique](technique.yaml)

Technical automations / failsafes.

### [Terrasse](terrasse.yaml)

Automations related to the terrace.

### [TV](tv.yaml)

Automations and template sensors controlling the living room **Govee TV** LED
backlight (`light.govee_tv`, model `H605C` via
[`Kosztyk/govee_native`](https://github.com/Kosztyk/govee_native)).

The logic is split between:

- [`entities/templates/tv_govee.yaml`](../entities/templates/tv_govee.yaml) for
  the template `binary_sensor` entities
- [`entities/input_number/govee_tv.yaml`](../entities/input_number/govee_tv.yaml)
  for the configurable hysteresis thresholds
- [`automations/tv.yaml`](tv.yaml) for the reactive turn-on / turn-off
  automations

#### 1. Distinguishing TV usage from PS5 Remote Play (with dual-threshold hysteresis)

All living room TV equipment (TV, PS5, Nintendo Switch dock, speakers, Govee
strip, and the salon `U6-Mesh` AP) shares a single Zigbee smart plug
(`switch.tv_switch` / `sensor.tv_active_power`). Measured power draw by state:

| Devices active | Observed power (`sensor.tv_active_power`) | Desired Govee TV state |
| --- | --- | --- |
| Base standby (*talon*: AP, speakers, standby TV/PS5) | `21 – 33 W` | Off |
| TV only (menus / streaming) or TV + Switch | `120 – 136 W` | **On** |
| **PS5 alone (Remote Play, TV screen off)** | **`140 – 240 W`** | **Off** |
| **TV + PS5** | **`225 – 340 W`** *(dips to ~225 W in dark scenes/menus)* | **On** |

To prevent the LED strip from turning on during PS5 Remote Play while avoiding
on/off "yo-yo" cycling when power fluctuates around a single value (e.g. PS5
menu or loading screen dips around `225–232 W`), `binary_sensor.tv_is_in_use`
combines local PS5 state with **dual ON/OFF hysteresis thresholds** and
debounce timers (`delay_on: 15s`, `delay_off: 45s`):

- **Console detection (`binary_sensor.ps5_is_in_use` & `binary_sensor.switch_is_in_use`)**:
  - `switch.ps5_994_power` comes from `ps5-mqtt` polling the PS5 directly over
    local UDP DDP (`192.168.0.227:9302`), requiring **no Sony PSN `NPSSO`
    token**.
  - **Power failsafe**: If `ps5-mqtt` is ever offline (`unavailable`/`unknown`),
    `ps5_is_in_use` falls back to plug power with hysteresis (`ON >= 150 W`,
    `OFF < 138 W`, since TV without PS5 never exceeds `136 W`).
  - `binary_sensor.tv_is_in_use` reads `switch.ps5_994_power` directly (zero
    `delay_on` lag) so waking the PS5 immediately selects the PS5 thresholds
    without a 5-second race condition.
  - `binary_sensor.switch_is_in_use` tracks `device_tracker.unifi_switch_2`
    (`docked_tv` vs `handheld_or_online`).
- **Hysteresis thresholds (`entities/input_number/govee_tv.yaml`)**:
  - **When PS5 is OFF / Standby**:
    - Turn **ON** at **`>= 90 W`** (`input_number.tv_power_on_threshold`)
    - Turn **OFF** below **`< 65 W`** (`input_number.tv_power_off_threshold`,
      `25 W` deadband)
  - **When PS5 is ON (Awake)**:
    - Turn **ON** at **`>= 255 W`** (`input_number.tv_ps5_power_on_threshold`) —
      guarantees PS5 Remote Play alone (`140–240 W`) never turns the strip on.
    - Turn **OFF** below **`< 215 W`**
      (`input_number.tv_ps5_power_off_threshold`, `40 W` deadband) — keeps the
      strip solidly ON during `225–235 W` menu/dark-scene dips, while turning
      the TV screen off drops power by ~100 W into `140–195 W` and cleanly turns
      Govee TV off.

#### 2. Living room darkness detection & Weather/Season/Sun failsafe

`binary_sensor.salon_suffisamment_sombre_pour_govee_tv` (`delay_on: 30s`,
`delay_off: 60s`) determines whether the living room is dark enough for
ambient TV lighting:

- **Primary sensor (WordClock LDR in the living room)**:
  Compares `sensor.wordclock_wordclock_light_sensor` against dual hysteresis
  thresholds:
  - Dark **ON** below **`140 lx`**
    (`input_number.govee_tv_wordclock_dark_threshold`)
  - Bright **OFF** at or above **`200 lx`**
    (`input_number.govee_tv_wordclock_bright_threshold`, `60 lx` deadband)
  - Because this measures real room brightness, if a living room lamp is on when
    the TV starts (`>= 140 lx`) and is switched off later (`< 140 lx`), Govee TV
    turns on automatically as soon as the room goes dark.
- **Failsafe (if the WordClock is disconnected / `unavailable`)**:
  Computes a dynamic solar elevation threshold (`state_attr('sun.sun', 'elevation')`)
  with `+1.5°` hysteresis, adjusted for season and local weather
  (`weather.cesson_sevigne` / `sensor.cesson_sevigne_cloud_cover`):
  - Base elevation: `2.0°`
  - Season bonus: `+2.0°` in `autumn` / `winter` (`0°` in `spring` / `summer`)
  - Weather bonus: `+6.0°` in heavy rain/storms (`pouring`, `lightning-rainy`,
    `hail`), `+4.0°` in `rainy`/`snowy`/`fog` or cloud cover `>= 85%`, `+2.5°`
    when `cloudy` or cloud cover `>= 60%`, `+1.0°` when `partlycloudy` or cloud
    cover `>= 30%`.

#### 3. Automations & EDF Tempo Red day blocking

- `Turn on Govee LED strip when TV is in use and living room is dark`
  (`1687101568970`):
  - Triggers when `binary_sensor.tv_is_in_use` or
    `binary_sensor.salon_suffisamment_sombre_pour_govee_tv` stays `on` for
    `15s` (or `1 min` after a Tempo transition), checks that both are `on`, and
    turns on both `light.govee_tv` and **`switch.govee_tv_dream_view_toggle`**
    (activating the TV camera DreamView video mode).
  - **EDF Tempo Red filter**: Blocks turn-on when
    `sensor.rte_tempo_couleur_actuelle == 'Rouge'` and
    `binary_sensor.rte_tempo_heures_creuses` is in `["off", "on"]` (currently
    blocked 24/7 on Red days; removing `"on"` from that list allows off-peak
    hours `22:00–06:00`).
- `Turn off Govee LED strip when TV stops or room becomes bright or Tempo Red starts`
  (`1687101610893`):
  - Turns off `light.govee_tv` when either binary sensor stays `off` for `30s`
    (combining with the `45s` sensor `delay_off` for `1m15s` total off-debounce)
    or `1 min` after a Tempo Red day starts.

### [Velo](velo.yaml)

Automations related to my bike

### [Vaccum cleaner](vacuumCleaner.yaml)

Here are all the automations related to my vacuum cleaner.

Note that some of the logic is managed in [scripts](../scripts/), in the
[`vacuum.yaml`](../scripts/vacuum.yaml) file.

- Some automations were related to the IFTT integration but since
  [Google removed the option for IFTTT to parse custom commands](<https://ifttt.com/explore/google-assistant-changes>),
  I had to get rid of
  them. Initially they were letting me say "OK Google, Clean the bedroom 3
  times", and the string "the bedroom 3 times" was passed down to HA, parsed
  (cf. [scripts](../scripts/vacuum.yaml)) and then the right command was sent
  to the vacuum.

The remaining automations are:

- `Start Cleaning Room`: I have a selector name `input_select.vacuum_room` which
  contains all the rooms in the house, selecting a room triggers the cleaning of
  it. I'm not really using it often but keeping it just in case.

- `vacuum Kitchen and dining room when we are away`: This one is a very basic
  automation that starts the vaccum at a fixed time if we are not home. It's not
  used anymore but kept as a reference. It was good enough when we were both
  working at the office but not anymore.

- `vacuum Kitchen and dining room when we are away (Covid version)`: It's
  the advanced version, named "Covid" because I started to work home during
  the pandemic. It waits for us to be away for 5mn (the timer is short
  because I want it to start while I'm bringing my daughter to school in the
  morning, even when passing through the school zone). Then if we do not have
  visitors, if it's between `08:00` and `input_datetime.nighttime_end`, if it's
  a regular worked day outside school vacations (in which case only 1 of us
  needs to be away) or a weekend, public holiday, or school vacation (in which
  case we need to be both away for 5mn), and finally if it has not done any
  cleaning in the last 12h, it starts vacuuming the ground floor (and the first
  floor if the office door is open). This is my most complicated automation, at
  least in regard to conditions.

- `Update the time of the last cleaning`: I'm tracking in
  `input_datetime.last_vacuum` the last time the vaccum cleaner has been doing
  its job, so that I'm not triggering it more than every 12h. That automation
  save the time whenever the vaccum is used.

- `Start/stop xiaomi fast scan interval` and `Update xiaomi map extractor`:
  The
  [Xiaomi integration](<https://www.home-assistant.io/integrations/xiaomi_miio/#xiaomi-mi-robot-vacuum>)
  stops working if it receives too many calls per day and the
  [map extractor](<https://github.com/PiotrMachowski/Home-Assistant-custom-components-Xiaomi-Cloud-Map-Extractor>)
  one is making a lot of calls if we want to be able to follow the vacuum on
  the map in real time. So that two automations work together to only update
  the map when one of the vacuum is in use.

#### Future improvements for the vaccum cleaner

- Treat holidays as non-working days (using the calendar integration)
- Still vacuum even if we are here if no cleaning has been done for days
- Find a way to be able to tell the vacuum not to vaccum right now but to do it
  later
- Use "And/Or" instead of multiple ifs to make the `Update xiaomi map extractor`
  automation easier to read
- Prevent/Delay the vacuum from starting if I'm at home and in a call

### [Working](working.yaml)

- These automations goal is to set the value of `input_boolean.working`
  depending on different signals to indicate if I'm working or not and impact
  other automations accordingly.

`input_datetime.work_start` and `input_datetime.work_end` indicate my usual
working hours.

At the moment:

- `Sets that I'm working when I'm at home`: Says I'm working at the begining of
  my shift if I'm at home.

- `Sets that I'm not working when I leave`: I stop working if I'm not at home
  (went running or just to the school)

- `Sets that I'm working when I come back`: Back at work when I'm back

- `Sets that I stop working at the end of my shift`: End my working time at the
  time entered in `input_datetime.work_end`.

#### Future improvements for the working indicator

- Use my computer status and meet status as an extra signal.

## Ideas

Some ideas of automations I want to add later on:

- Detecting if I forgot to take out the trash
- Good night routine which switches off lights, close curtains, and tell me if a
  door is open
- good morning routine, with also a summary of my day (do I have a lunch
  planned, is it me or my wife who's in charge of my daughters activities, etc...)
- Detect if a car approches the house (I want to be able to say "I'm waiting for
  someone, tell me when they arrive")
- Circadian lights
- Party mode (setting all lights in music modes if possible, off if not)
- Reminder if it's past the end of school time and nobody seems to be at the
  school
- "You have mail" notification using a sensor in my mailbox
- Smart heating
- More proactive notifications with CTA like receiving a chat messages that
  says "According to your calendar, your visitors should have left, should I
  deactivate the visitor mode?".
- Redo what I was doing in Canada with a remote that was switching between
  different scenes in my living-room (for ref.
  [automations](<https://github.com/Giom-V/Home-assistant/blob/620sapins-rpi3b-hassbian/automations/ikeaController.yaml>),
  [scripts](<https://github.com/Giom-V/Home-assistant/blob/620sapins-rpi3b-hassbian/scripts/livingroom.yaml>)
  and
  [scenes](<https://github.com/Giom-V/Home-assistant/blob/620sapins-rpi3b-hassbian/scenes/LivingRoom.yaml>))
