.PHONY: deploy

deploy:
	git checkout master
	git pull origin master
	eas update --branch master --message "update"
