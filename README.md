# Notatnik — od pomysłu do działania

[Wypróbuj demo](https://pawel.na-seans.pl/notatnik.html) · [Otwórz tryb „Po kolei”](https://pawel.na-seans.pl/notatnik.html#skupienie)

**Android i Windows · 1.0.20 · Czeka na publikację dla testerów**

Kiedy zapisuję myśl w pośpiechu, wybieranie kategorii potrafi mnie zatrzymać. Kiedy wracam do długiej listy, każde kolejne zadanie konkuruje o uwagę. Zaprojektowałem Notatnik wokół tych dwóch momentów.

## Spróbuj w minutę

1. Wpisz myśl i zapisz ją bez kategorii.
2. W „Mojej liście” wpisz kilka zadań, każde w osobnym wierszu. Przeciągnij najważniejsze na początek.
3. Włącz „Po kolei”. Pozostałe zadania są rozmyte. Dopisz pierwszy mały krok, zrób przerwę i wróć do niego.

Demo używa przykładowych danych, a odświeżenie resetuje sesję. PIN jest symulowany. Nie wpisuj prywatnych informacji. Widżet i powiadomienia Androida wymagają instalacji aplikacji.

## Jak działa projekt

- [Wspólny interfejs](na-pozniej-android/app/src/main/assets) w HTML, CSS i JavaScript obsługuje edytor, listy, samouczek i skupienie. Dzięki temu zmiany w tych ekranach trafiają na obie platformy.
- [Android](na-pozniej-android/app/src/main/java) używa Java i WebView. Warstwa natywna obsługuje lokalny zapis, widżet i przypomnienia.
- [Windows](notatnik-windows/Program.cs) używa C#, WinForms i WebView2. Dane są lokalne. Nie ma synchronizacji między urządzeniami.

Projekt rozwijam z pomocą Codex. Decyzje o przebiegu pracy i wyglądzie podejmuję na podstawie kolejnych prototypów.

## Uruchomienie

Z katalogu głównego w PowerShell, dla Androida z JDK 17 i Android SDK 36 (minimum Android 8.0) uruchom

```powershell
.\na-pozniej-android\gradlew.bat -p na-pozniej-android assembleDebug
```

Dla Windows x64 z .NET Framework i WebView2 Runtime uruchom

```powershell
.\notatnik-windows\build.ps1
```

Skrypt pobiera zależność WebView2 z NuGet.

## Weryfikacja

Uruchom `node tests/smoke.cjs` z Node.js i Chrome. Zmienna `CHROME_PATH` pozwala wskazać lokalizację Chrome. Test pracuje na kopii interfejsu w tymczasowym profilu. Obejmuje samouczek, przerwę, pierwszy krok i edycję chronionych wpisów. Nie sprawdza natywnych powiadomień ani obsługi gestów na fizycznym telefonie.

**Co chcę sprawdzić z testerami?** Czy bez instrukcji potrafią wpisać trzy zadania i po przerwie wrócić do właściwego kroku? Zapiszę, gdzie potrzebowali pomocy, i powtórzę próbę po poprawkach.
