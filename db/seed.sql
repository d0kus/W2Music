INSERT INTO genres (name) VALUES
    ('Alternative'),      -- 1
    ('Pop'),              -- 2
    ('Indie Pop'),        -- 3
    ('Psychedelic Rock'), -- 4
    ('Metalcore'),        -- 5
    ('Rock'),             -- 6
    ('Hip Hop'),          -- 7
    ('Indie Rock'),       -- 8
    ('Electronic');       -- 9

INSERT INTO songs (title, artist, album, duration_sec, is_favorite, genre_id) VALUES
    ('Reflections', 'The Neighbourhood', 'Hard To Imagine The Neighbourhood Ever Changing', 245, TRUE, 1),
    ('Blinding Lights', 'The Weeknd', 'After Hours', 200, FALSE, 2),
    ('Cigarettes out the Window', 'TV Girl', 'Who Really Cares', 199, FALSE, 3),
    ('The Less I Know The Better', 'Tame Impala', 'Currents', 217, FALSE, 4),
    ('Can You Feel My Heart', 'Bring Me The Horizon', 'Sempiternal', 229, TRUE, 5),
    ('Wicked Game', 'Chris Isaak', 'Heart Shaped World', 290, TRUE, 6),
    ('Shape Of My Heart', 'Sting', 'Ten Summoner''s Tales', 280, TRUE, 2),
    ('SICKO MODE', 'Travis Scott', 'ASTROWORLD', 313, TRUE, 7),
    ('Sweater Weather', 'The Neighbourhood', 'I Love You.', 240, TRUE, 1),
    ('Starboy', 'The Weeknd', 'Starboy', 230, TRUE, 2),
    ('After Hours', 'The Weeknd', 'After Hours', 361, FALSE, 2),
    ('Borderline', 'Tame Impala', 'The Slow Rush', 238, TRUE, 4),
    ('Lovers Rock', 'TV Girl', 'French Exit', 214, FALSE, 3),
    ('Throne', 'Bring Me The Horizon', 'That''s the Spirit', 191, TRUE, 5),
    ('goosebumps', 'Travis Scott', 'Birds in the Trap Sing McKnight', 244, TRUE, 7),
    ('Do I Wanna Know?', 'Arctic Monkeys', 'AM', 272, TRUE, 8),
    ('505', 'Arctic Monkeys', 'Favourite Worst Nightmare', 253, FALSE, 8),
    ('Bohemian Rhapsody', 'Queen', 'A Night at the Opera', 354, TRUE, 6),
    ('Creep', 'Radiohead', 'Pablo Honey', 239, FALSE, 1),
    ('HUMBLE.', 'Kendrick Lamar', 'DAMN.', 177, TRUE, 7),
    ('Instant Crush', 'Daft Punk', 'Random Access Memories', 337, FALSE, 9),
    ('bad guy', 'Billie Eilish', 'WHEN WE ALL FALL ASLEEP, WHERE DO WE GO?', 194, FALSE, 2);