#!/bin/bash

echo -e "\n Test 1: ClassicMorty (1 round with 3 boxes)"
node rickmorty.js 3 ./classic_morty.js ClassicMorty

echo -e "\n Test 2: LazyMorty (1 round with 3 boxes)"
node rickmorty.js 3 ./lazy_morty.js LazyMorty

echo -e "\n Test 3: No arguments"
node rickmorty.js

echo -e "\n Test 4: Only one argument (1)"
node rickmorty.js 1

echo -e "\n Test 5: Non-existent Morty class"
node rickmorty.js 3 ./classic_morty.js NotAMorty
