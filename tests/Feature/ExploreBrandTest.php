<?php

use Inertia\Testing\AssertableInertia as Assert;

test('guests can view the brand foundation specimen in day mode by default', function () {
    $this->get('/explore/brand')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('explore/brand')
            ->where('mode', 'day')
            ->where('direction', 'a')
        );
});

test('the brand specimen opens the mode and direction named in the link', function () {
    $this->get('/explore/brand?mode=night&direction=c')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('mode', 'night')
            ->where('direction', 'c')
        );
});

test('the brand specimen ignores unknown mode and direction values', function () {
    $this->get('/explore/brand?mode=sepia&direction=z')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('mode', 'day')
            ->where('direction', 'a')
        );
});
