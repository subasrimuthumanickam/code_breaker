

const wordScrambleController = require("../controllers/wordScrambleController");

router.get(
  "/wordscramble/round/:roomCode",
  wordScrambleController.getWordHuntRound
);

router.post(
  "/wordscramble/submit-word",
  wordScrambleController.submitWord
);