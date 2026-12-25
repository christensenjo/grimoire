<?php

it('returns a successful response', function () {
    $response = $this->get('/');

    $response->assertStatus(200);
});

it('serves the studio landing exploration', function () {
    $this->get('/explore/landing-studio')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('welcome'));
});
