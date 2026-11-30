# My Precious Movie Library

A shared library for managing movies and their watch, acquisition, and rating statuses. All signed-in users see the same movies and statuses.

## Language

**Movie**:
A film recorded in the **Movie Library**. A movie can have one or more **Genres**, a watch status, an acquisition status, and an optional rating.

**Movie Library**:
The shared collection of movies and their statuses, available to all signed-in users.
_Avoid_: Personal movie library

**Genre**:
A category that describes a movie, such as Fantasy.
_Avoid_: Type

**Watch status**:
Whether a movie has been watched at least once; this status is shared and independent of acquisition status. Its values are Seen and To see.

**Acquisition status**:
Whether a movie is Owned or marked To own. To own means I want to buy the movie; it is independent of watch status.

**Rating**:
An optional shared evaluation of a movie: Fantastic or Bad. A movie without either rating is unrated; “OK” is not a separate rating.
