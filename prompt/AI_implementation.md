ROLE:
tu es expert html, javascript, Github Copilot et ChatGPT Codex

CONTEXT:
Dans le cadre d'un entrainement pour passer la certification microsoft GH-300, ce projet simule un questionnaire dont les questions sont similaire à l'examen.

Maintenant, il faudrait y intégrer des instructions AI, agents.md et skills en mutualisant les instructions au maximum entre Codex et Github

REQUIREMENT
- Créer un schema sur base du fichier gh-300.json dans le fichier questionnaires.schema.jsonc 
- créer un agents.md en minimisant l'utilisation de token sur base du projet actuel en référent les skills entre autre. Je suis ouvert aux suggestions.
- avant de créer les agents, peux-tu regarder à ce skill e:\AI\ComfyUI\custom_nodes\ComfyUI-Minimax_H3_Novel_Pipeline\.github\skills\spec\SKILL.md car je pense qu'il pourrait être intéressant pour créer les agents et les instructions. Je suis ouvert aux suggestions.
- Créer un agent orchestrateur qui s'appelle Bob
- Créer un agent qui va extraire les questions/réponses de la source de donnée (excel, csv, lien html) sous le format Json en respectant le schema précédement définit
- Créer un agent qui va pour chaque questions vérifier la vérasité de la réponse et le notifier s'il y a une erreur, un doute ou si c'est deprecated
- Créer un agent développeur qui va mettre à jour l'html, le javascript et le css
- Créer un agent reviewer qui va reviewer les changements de l'agent développeur
- Créer des instructions pour l'html, le javascript, le css et le json
- Créer un agent pour mettre le readme.md a jour avec le changelog. Pour info, la version actuelle se trouve dans index.html class program-version. Elle doit impérativement être synchroniser avec celle indiqué dans le readme.md. Les versions sont triés de façon descendante

CONTRAINTE:
Chaque agent devrait etre optimiser pour sa tache en lui attribuant les plus petits modeles suffisant pour sa tache ainsi que mcp et tool.
Les instructions devrait se baser sur les concepts de bonne programmation propres à son language (SOLID, KISS, ...) de façon à respecter les standard de bonne pratique, améliorer la maintenabilité et la sécurité.
L'idéal, si c'est possible est de créer cela pour Codex et pour Github en mutualisant le code au maximum

Questions
Si tu as des questions ou suggestions pour améliorer l'efficacité des agents, skills ou instructions, pose les moi et attend ma réponse pour en tenir compte et avancer dans l'implémentation.